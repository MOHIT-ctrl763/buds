import crypto from 'crypto';
import Razorpay from 'razorpay';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import PromoCode from '../models/PromoCode.js';

const generateOrderId = () => `AUD-VIP-${Math.floor(100000 + Math.random() * 900000)}`;

const METRO_PREFIXES = new Set(['11', '40', '56', '50', '60', '70', '38', '41']);
const REMOTE_PREFIXES = new Set(['19', '79', '74', '68', '90', '91', '92', '93', '94', '95', '96', '97', '98', '99']);

export function evaluatePincodeServiceability(rawPincode) {
  const pincode = String(rawPincode || '').trim();
  if (!/^[1-9][0-9]{5}$/.test(pincode)) {
    return {
      serviceable: false,
      pincode,
      message: 'Please enter a valid 6-digit Indian PIN code.',
    };
  }

  const prefix2 = pincode.slice(0, 2);
  let zone = 'Standard National';
  let minDays = 3;
  let maxDays = 5;
  let courierSuggested = 'Delhivery Express';
  let codAvailable = true;

  if (METRO_PREFIXES.has(prefix2)) {
    zone = 'Metro Express';
    minDays = 2;
    maxDays = 3;
    courierSuggested = 'BlueDart Air';
    codAvailable = true;
  } else if (REMOTE_PREFIXES.has(prefix2)) {
    zone = 'Extended Zone';
    minDays = 5;
    maxDays = 7;
    courierSuggested = 'Delhivery Air';
    codAvailable = false;
  }

  const estimatedDelivery = new Date(Date.now() + maxDays * 24 * 60 * 60 * 1000);
  const estimatedDateLabel = estimatedDelivery.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return {
    serviceable: true,
    pincode,
    zone,
    courierSuggested,
    minDays,
    maxDays,
    estimatedDelivery,
    estimatedDateLabel,
    codAvailable,
    shippingCost: 0,
  };
}

const getRazorpayClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) return null;
  return { client: new Razorpay({ key_id: keyId, key_secret: keySecret }), keyId, keySecret };
};

/**
 * Validates customer/shipping input, looks up authoritative DB prices and promo codes,
 * and returns a normalized Order payload (or an { error } object).
 */
async function prepareValidatedOrder(body) {
  const {
    firstName,
    lastName,
    email,
    phone,
    address,
    city,
    state,
    pincode,
    engravingNotes,
    paymentMethod,
    items,
    promoCode,
  } = body;

  if (!firstName || !email || !phone || !address || !city || !pincode) {
    return {
      error: { status: 400, message: 'Please provide all required customer and shipping fields' },
    };
  }

  if (!/^[0-9]{10}$/.test(String(phone).trim())) {
    return {
      error: { status: 400, message: 'Contact number must be exactly 10 digits (numbers only)' },
    };
  }

  if (!Array.isArray(items) || items.length === 0) {
    return { error: { status: 400, message: 'Order must contain at least one item' } };
  }

  const productIds = items.map((item) => item.productId || item.id);
  const dbProducts = await Product.find({ id: { $in: productIds } });
  const productMap = new Map(dbProducts.map((p) => [p.id, p]));

  let subtotal = 0;
  const normalizedItems = [];

  for (const item of items) {
    const pid = item.productId || item.id;
    const dbProduct = productMap.get(pid);
    if (!dbProduct) {
      return { error: { status: 404, message: `Product not found: ${pid}` } };
    }

    const quantity = Math.max(1, Number(item.quantity) || 1);
    subtotal += dbProduct.price * quantity;

    normalizedItems.push({
      productId: dbProduct.id,
      name: dbProduct.name,
      price: dbProduct.price,
      originalPrice: dbProduct.originalPrice,
      quantity,
      selectedColor: item.selectedColor || dbProduct.color,
      engravingText: (item.engravingText || '').slice(0, 16),
    });
  }

  let discountAmount = 0;
  let appliedCode = null;
  if (promoCode && promoCode.trim()) {
    const promo = await PromoCode.findOne({
      code: promoCode.trim().toUpperCase(),
      isActive: true,
    });
    if (promo && (!promo.expiresAt || promo.expiresAt > new Date())) {
      discountAmount = Math.round(subtotal * promo.discountPercent);
      appliedCode = promo.code;
    }
  }

  const shippingCost = 0;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);
  const pinInfo = evaluatePincodeServiceability(pincode);

  if (paymentMethod === 'cod' && pinInfo.serviceable && !pinInfo.codAvailable) {
    return {
      error: {
        status: 400,
        message: `Cash on Delivery is unavailable for PIN ${pinInfo.pincode} (${pinInfo.zone}). Please pay via UPI or Card.`,
      },
    };
  }

  const methodUsed = paymentMethod || 'upi';
  const initShipping = {
    courier: pinInfo.courierSuggested || 'Delhivery Express',
    awb: '',
    estimatedDelivery: pinInfo.estimatedDelivery || new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    currentLocation: 'Aud Atelier Hub, Mumbai',
    events: [
      {
        status: 'confirmed',
        title: 'Order Confirmed',
        location: 'Aud Atelier, Mumbai',
        note:
          methodUsed === 'cod'
            ? 'Cash on Delivery order confirmed & queued for dispatch prep'
            : 'Prepaid payment verified & queued for acoustic QA',
        timestamp: new Date(),
      },
    ],
  };

  return {
    data: {
      orderId: generateOrderId(),
      customer: { firstName, lastName, email, phone },
      shippingAddress: { address, city, state, pincode },
      engravingNotes: engravingNotes || '',
      paymentMethod: methodUsed,
      items: normalizedItems,
      promoCode: appliedCode,
      subtotal,
      discountAmount,
      shippingCost,
      totalAmount,
      status: 'confirmed',
      shipping: initShipping,
    },
  };
}

/**
 * POST /api/orders/create-payment (Authenticated Customer)
 * Creates a Razorpay test/live order for authoritative cart total.
 */
export const createRazorpayOrder = async (req, res, next) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay payment gateway is not configured on the server.',
      });
    }

    const { data, error } = await prepareValidatedOrder(req.body);
    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    const amountPaise = Math.round(data.totalAmount * 100);
    if (amountPaise <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order total for online payment',
      });
    }

    const rzpOrder = await rzp.client.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: data.orderId,
      notes: {
        email: data.customer.email,
        phone: data.customer.phone,
      },
    });

    res.status(200).json({
      success: true,
      data: {
        keyId: rzp.keyId,
        razorpayOrderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        totalAmount: data.totalAmount,
        receipt: data.orderId,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/orders/verify-payment (Authenticated Customer)
 * Verifies Razorpay HMAC-SHA256 signature and creates the paid Order in MongoDB.
 */
export const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay payment gateway is not configured on the server.',
      });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, ...orderBody } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing Razorpay payment verification details.',
      });
    }

    const expectedSig = crypto
      .createHmac('sha256', rzp.keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuf = Buffer.from(String(razorpay_signature), 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed. Order not placed.',
      });
    }

    const existing = await Order.findOne({ 'paymentDetails.razorpayPaymentId': razorpay_payment_id });
    if (existing) {
      return res.status(200).json({
        success: true,
        message: 'Payment Verified & Bespoke Order Confirmed',
        data: existing,
      });
    }

    const { data, error } = await prepareValidatedOrder(orderBody);
    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    const rzpOrder = await rzp.client.orders.fetch(razorpay_order_id);
    if (Number(rzpOrder.amount) !== Math.round(data.totalAmount * 100)) {
      return res.status(400).json({
        success: false,
        message: 'Paid amount does not match current cart total.',
      });
    }

    const order = await Order.create({
      ...data,
      paymentMethod: orderBody.paymentMethod === 'card' ? 'card' : 'upi',
      paymentStatus: 'paid',
      paymentDetails: {
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Payment Verified & Bespoke Order Confirmed',
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/orders
 * Places a Cash-on-Delivery (COD) order in MongoDB after server-side price/promo validation.
 */
export const createOrder = async (req, res, next) => {
  try {
    const method = req.body.paymentMethod || 'cod';
    if (method !== 'cod') {
      return res.status(400).json({
        success: false,
        message: 'Online payments (UPI/Card) must be completed via Razorpay verification.',
      });
    }

    const { data, error } = await prepareValidatedOrder(req.body);
    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    const order = await Order.create({
      ...data,
      paymentMethod: 'cod',
      paymentStatus: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Bespoke Order Confirmed',
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/orders/my (Authenticated Customer)
 * Returns all orders placed with the logged-in customer's email.
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const email = req.user?.email?.toLowerCase();
    if (!email) {
      return res.status(401).json({ success: false, message: 'User email not found' });
    }
    const orders = await Order.find({ 'customer.email': email }).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/orders/check-pincode/:pincode
 * Built-in test pincode serviceability & ETA estimator (0 external setup).
 */
export const checkPincode = async (req, res) => {
  const result = evaluatePincodeServiceability(req.params.pincode);
  if (!result.serviceable) {
    return res.status(400).json({ success: false, ...result });
  }
  return res.json({ success: true, data: result });
};

/**
 * GET /api/orders/:orderId
 * Public order tracking by Acquisition ID (AUD-VIP-XXXXXX) or Test AWB (AUD-TRK-XXXXXX)
 */
export const getOrderById = async (req, res, next) => {
  try {
    const query = req.params.orderId.trim().toUpperCase();
    const order = await Order.findOne({
      $or: [{ orderId: query }, { 'shipping.awb': query }],
    });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order or AWB tracking ID not found' });
    }
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/orders (Admin)
 */
export const getAllOrders = async (_req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/orders/:orderId/status (Admin)
 */
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findOneAndUpdate(
      { orderId: req.params.orderId.trim().toUpperCase() },
      { status },
      { new: true, runValidators: true }
    );
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/orders/:orderId/cancel (Authenticated Customer)
 */
export const cancelMyOrder = async (req, res, next) => {
  try {
    const orderId = req.params.orderId.trim().toUpperCase();
    const email = req.user?.email?.toLowerCase();
    const { reason } = req.body;

    const order = await Order.findOne({ orderId, 'customer.email': email });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }
    if (!['confirmed', 'calibrating'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Order has already been shipped or completed and cannot be cancelled directly.',
      });
    }

    order.status = 'cancelled';
    order.cancelReason = String(reason || 'Cancelled by customer').trim();
    order.shipping = order.shipping || { events: [] };
    order.shipping.currentLocation = 'Cancelled before dispatch';
    order.shipping.events.push({
      status: 'cancelled',
      title: 'Order Cancelled',
      location: 'Aud Atelier, Mumbai',
      note: order.cancelReason,
      timestamp: new Date(),
    });
    await order.save();

    res.json({
      success: true,
      message: 'Order cancelled successfully.',
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/orders/:orderId/return (Authenticated Customer)
 */
export const requestReturnOrder = async (req, res, next) => {
  try {
    const orderId = req.params.orderId.trim().toUpperCase();
    const email = req.user?.email?.toLowerCase();
    const { reason, refundUpi } = req.body;

    if (!reason || !String(reason).trim()) {
      return res.status(400).json({ success: false, message: 'Please provide a reason for return/refund.' });
    }

    const order = await Order.findOne({ orderId, 'customer.email': email });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }
    if (order.status !== 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'Return requests are only available for delivered orders.',
      });
    }
    if (order.returnRequest?.status && order.returnRequest.status !== 'none') {
      return res.status(400).json({
        success: false,
        message: `Return request is already ${order.returnRequest.status}.`,
      });
    }

    if (order.paymentMethod === 'cod' && (!refundUpi || !String(refundUpi).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your UPI ID for COD refund transfer.',
      });
    }

    order.returnRequest = {
      status: 'requested',
      reason: String(reason).trim(),
      refundUpi: String(refundUpi || '').trim(),
      requestedAt: new Date(),
      adminNote: '',
    };
    await order.save();

    res.json({
      success: true,
      message: 'Return & refund request submitted. Our team will review it shortly.',
      data: order,
    });
  } catch (err) {
    next(err);
  }
};
