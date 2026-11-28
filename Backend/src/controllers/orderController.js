import Order from '../models/Order.js';
import Product from '../models/Product.js';
import PromoCode from '../models/PromoCode.js';

const generateOrderId = () => `ROCKO-VIP-${Math.floor(100000 + Math.random() * 900000)}`;

/**
 * POST /api/orders
 * Validates items against Product catalog, applies optional promoCode server-side,
 * and creates a persisted Order document in MongoDB.
 */
export const createOrder = async (req, res, next) => {
  try {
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
    } = req.body;

    if (!firstName || !email || !phone || !address || !city || !pincode) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required customer and shipping fields',
      });
    }

    if (!/^[0-9]{10}$/.test(String(phone).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Contact number must be exactly 10 digits (numbers only)',
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item',
      });
    }

    // Look up authoritative prices from MongoDB
    const productIds = items.map((item) => item.productId || item.id);
    const dbProducts = await Product.find({ id: { $in: productIds } });
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    let subtotal = 0;
    const normalizedItems = [];

    for (const item of items) {
      const pid = item.productId || item.id;
      const dbProduct = productMap.get(pid);
      if (!dbProduct) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${pid}`,
        });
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

    const shippingCost = 0; // Complimentary white-glove delivery
    const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);

    const order = await Order.create({
      orderId: generateOrderId(),
      customer: { firstName, lastName, email, phone },
      shippingAddress: { address, city, state, pincode },
      engravingNotes: engravingNotes || '',
      paymentMethod: paymentMethod || 'upi',
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      items: normalizedItems,
      promoCode: appliedCode,
      subtotal,
      discountAmount,
      shippingCost,
      totalAmount,
      status: 'confirmed',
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
 * GET /api/orders/:orderId
 * Public order tracking by Acquisition ID (ROCKO-VIP-XXXXXX)
 */
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId.trim().toUpperCase() });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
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
