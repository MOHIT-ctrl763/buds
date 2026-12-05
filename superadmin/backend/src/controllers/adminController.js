import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import PromoCode from '../models/PromoCode.js';
import ContactInquiry from '../models/ContactInquiry.js';
import NewsletterSubscriber from '../models/NewsletterSubscriber.js';
import VideoClip from '../models/VideoClip.js';
import AuditLog from '../models/AuditLog.js';
import SiteSettings from '../models/SiteSettings.js';
import CarouselSlide from '../models/CarouselSlide.js';
import Review from '../models/Review.js';
import { deleteImageKitUrls } from './mediaController.js';

async function recordAudit(actor, action, target) {
  try {
    await AuditLog.create({ actor: actor || 'Super Admin', action, target });
  } catch {
    // non-fatal
  }
}

/* ── 1. Overview / Bootstrap ── */
export const getOverview = async (_req, res, next) => {
  try {
    const [products, orders, users, promos, inquiries, subscribers, videos, auditLogs, settingsDoc, carouselSlides, reviews] =
      await Promise.all([
        Product.find().sort({ createdAt: -1 }),
        Order.find().sort({ createdAt: -1 }),
        User.find().select('-password').sort({ createdAt: -1 }),
        PromoCode.find().sort({ createdAt: -1 }),
        ContactInquiry.find().sort({ createdAt: -1 }),
        NewsletterSubscriber.find().sort({ createdAt: -1 }),
        VideoClip.find().sort({ order: 1 }),
        AuditLog.find().sort({ createdAt: -1 }).limit(50),
        SiteSettings.findOne({ key: 'global' }),
        CarouselSlide.find().sort({ order: 1, createdAt: 1 }),
        Review.find().sort({ createdAt: -1 }),
      ]);
    const settings = settingsDoc || (await SiteSettings.create({ key: 'global' }));

    // Enrich users with order count & total spent from shared orders collection
    const orderStatsByEmail = new Map();
    for (const o of orders) {
      if (o.status === 'cancelled') continue;
      const em = o.customer?.email?.toLowerCase();
      if (!em) continue;
      const cur = orderStatsByEmail.get(em) || { count: 0, spent: 0 };
      cur.count += 1;
      cur.spent += o.totalAmount || 0;
      orderStatsByEmail.set(em, cur);
    }

    const enrichedUsers = users.map((u) => {
      const stats = orderStatsByEmail.get(u.email.toLowerCase()) || { count: 0, spent: 0 };
      return {
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.status || 'active',
        city: u.city || 'Mumbai',
        ordersCount: stats.count,
        totalSpent: stats.spent,
        joinedAt: u.createdAt ? new Date(u.createdAt).toISOString().slice(0, 10) : '',
      };
    });

    res.json({
      success: true,
      data: {
        products,
        orders,
        users: enrichedUsers,
        promos,
        inquiries,
        subscribers,
        videos,
        auditLogs,
        settings,
        carouselSlides,
        reviews,
      },
    });
  } catch (err) {
    next(err);
  }
};

/* ── 2. Products CRUD ── */
export const listProducts = async (_req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ success: true, count: products.length, data: products });
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const body = req.body;
    const slug =
      body.id?.trim() ||
      body.name
        ?.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const price = Number(body.price);
    const originalPrice = Number(body.originalPrice) || price;
    const pct = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

    const images = Array.isArray(body.images)
      ? body.images.map((u) => (u || '').trim()).filter(Boolean).slice(0, 3)
      : body.image
      ? [body.image.trim()]
      : [];

    const highlightImages = Array.isArray(body.highlightImages)
      ? body.highlightImages.map((u) => (u || '').trim()).filter(Boolean).slice(0, 4)
      : [];

    const specs =
      body.specs && typeof body.specs === 'object' && Object.keys(body.specs).length > 0
        ? body.specs
        : {
            ...(body.driver ? { 'Driver Size': body.driver } : {}),
            ...(body.battery ? { 'Battery / Playback': body.battery } : {}),
            ...(body.anc ? { 'Active Noise Cancellation': body.anc } : {}),
            ...(body.latency ? { Latency: body.latency } : {}),
          };

    const product = await Product.create({
      ...body,
      id: slug,
      color: (body.color || '').trim() || 'Signature Black',
      price,
      originalPrice,
      discount: pct > 0 ? `${pct}% OFF` : '',
      images,
      highlightImages,
      image: images[0] || body.image || '',
      videoUrl: (body.videoUrl || '').trim(),
      specs,
      stock: Number(body.stock) || 0,
      isActive: body.isActive !== undefined ? body.isActive : true,
    });

    await recordAudit(req.user?.name, 'Added new product', product.name);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const existing = await Product.findOne({ id: req.params.id });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const oldUrls = [
      ...(existing.images || []),
      ...(existing.highlightImages || []),
      existing.image,
      existing.videoUrl,
    ].filter(Boolean);

    const updates = { ...req.body };
    if (Array.isArray(updates.images)) {
      updates.images = updates.images.map((u) => (u || '').trim()).filter(Boolean).slice(0, 3);
      updates.image = updates.images[0] || updates.image || '';
    }
    if (Array.isArray(updates.highlightImages)) {
      updates.highlightImages = updates.highlightImages.map((u) => (u || '').trim()).filter(Boolean).slice(0, 4);
    }
    if (updates.videoUrl !== undefined) {
      updates.videoUrl = (updates.videoUrl || '').trim();
    }
    if (updates.specs && typeof updates.specs === 'object') {
      const cleanSpecs = {};
      for (const [k, v] of Object.entries(updates.specs)) {
        if (String(k).trim() && String(v).trim()) {
          cleanSpecs[String(k).trim()] = String(v).trim();
        }
      }
      updates.specs = cleanSpecs;
    }
    if (updates.price !== undefined || updates.originalPrice !== undefined) {
      const price = updates.price !== undefined ? Number(updates.price) : existing.price;
      const originalPrice =
        updates.originalPrice !== undefined ? Number(updates.originalPrice) : existing.originalPrice;
      const pct = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
      updates.price = price;
      updates.originalPrice = originalPrice;
      updates.discount = pct > 0 ? `${pct}% OFF` : existing.discount;
    }

    const product = await Product.findOneAndUpdate({ id: req.params.id }, updates, {
      new: true,
      runValidators: true,
    });

    const newUrlSet = new Set([
      ...(product.images || []),
      ...(product.highlightImages || []),
      product.image,
      product.videoUrl,
    ].filter(Boolean));
    const removedUrls = oldUrls.filter((u) => !newUrlSet.has(u));
    if (removedUrls.length > 0) {
      deleteImageKitUrls(removedUrls);
    }

    await recordAudit(req.user?.name, 'Updated product', product.name);
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findOneAndDelete({ id: req.params.id });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    await deleteImageKitUrls([
      ...(product.images || []),
      ...(product.highlightImages || []),
      product.image,
      product.videoUrl,
    ]);
    await recordAudit(req.user?.name, 'Removed product', product.name);
    res.json({ success: true, message: 'Product removed', data: product });
  } catch (err) {
    next(err);
  }
};

/* ── 3. Orders Management ── */
export const listOrders = async (_req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
};

const generateTestAwb = () => `AUD-TRK-${Math.floor(100000 + Math.random() * 900000)}`;

const CHECKPOINT_LABELS = {
  confirmed: 'Order Confirmed',
  calibrating: 'Quality Check & Packed',
  shipped: 'Dispatched / Handed to Courier',
  in_transit: 'In Transit Between Hubs',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered to Recipient',
  cancelled: 'Order Cancelled',
};

const SIMULATION_SEQUENCE = ['confirmed', 'calibrating', 'shipped', 'in_transit', 'out_for_delivery', 'delivered'];

function applyShippingCheckpoint(order, checkpointStatus, opts = {}) {
  const shipping = order.shipping?.toObject ? order.shipping.toObject() : order.shipping || {};
  const city = order.shippingAddress?.city || 'Destination City';
  const pincode = order.shippingAddress?.pincode || '';
  const courier = (opts.courier || shipping.courier || 'Delhivery Express').trim();

  let awb = (opts.awb !== undefined ? String(opts.awb) : shipping.awb || '').trim().toUpperCase();
  if (!awb && ['shipped', 'in_transit', 'out_for_delivery', 'delivered'].includes(checkpointStatus)) {
    awb = generateTestAwb();
  }

  const defaultLocations = {
    confirmed: 'Aud Atelier, Mumbai',
    calibrating: 'Aud QA & Packaging Bench, Mumbai',
    shipped: `${courier} Origin Hub, Mumbai`,
    in_transit: `${city} Regional Sort Facility`,
    out_for_delivery: `Delivery Center, ${city}${pincode ? ` (${pincode})` : ''}`,
    delivered: `Delivered at ${city}${pincode ? ` - ${pincode}` : ''}`,
    cancelled: 'Cancelled prior to dispatch',
  };

  const defaultNotes = {
    confirmed: 'Order recorded & payment confirmed',
    calibrating: 'Acoustic QC completed & parcel sealed for courier pickup',
    shipped: `Manifested with ${courier}${awb ? ` (AWB: ${awb})` : ''}`,
    in_transit: `Line-haul movement towards ${city}`,
    out_for_delivery: 'Assigned to field executive for doorstep handover',
    delivered: 'Package signed and handed over safely',
    cancelled: order.cancelReason || 'Order cancelled',
  };

  const location = (opts.location || defaultLocations[checkpointStatus] || city).trim();
  const note = (opts.note || defaultNotes[checkpointStatus] || '').trim();
  const events = Array.isArray(shipping.events) ? [...shipping.events] : [];

  events.push({
    status: checkpointStatus,
    title: CHECKPOINT_LABELS[checkpointStatus] || checkpointStatus,
    location,
    note,
    timestamp: new Date(),
  });

  const now = new Date();
  order.shipping = {
    courier,
    awb,
    estimatedDelivery:
      opts.estimatedDelivery
        ? new Date(opts.estimatedDelivery)
        : shipping.estimatedDelivery || new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    dispatchedAt:
      shipping.dispatchedAt ||
      (['shipped', 'in_transit', 'out_for_delivery', 'delivered'].includes(checkpointStatus) ? now : null),
    deliveredAt: checkpointStatus === 'delivered' ? now : shipping.deliveredAt || null,
    currentLocation: location,
    events,
  };

  if (checkpointStatus === 'calibrating') order.status = 'calibrating';
  else if (['shipped', 'in_transit', 'out_for_delivery'].includes(checkpointStatus)) order.status = 'shipped';
  else if (checkpointStatus === 'delivered') order.status = 'delivered';
  else if (checkpointStatus === 'cancelled') order.status = 'cancelled';
  else if (checkpointStatus === 'confirmed') order.status = 'confirmed';
}

export const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId.trim().toUpperCase() });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    const nextStatus = req.body.status;
    applyShippingCheckpoint(order, nextStatus, {
      courier: req.body.courier,
      awb: req.body.awb,
      location: req.body.location,
      note: req.body.note,
    });
    await order.save();
    await recordAudit(req.user?.name, `Updated order status to ${order.status}`, order.orderId);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

export const updateOrderShipping = async (req, res, next) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId.trim().toUpperCase() });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    let checkpointStatus = req.body.checkpointStatus;
    if (req.body.simulateNext) {
      const events = order.shipping?.events || [];
      const lastCheckpoint = events.length > 0 ? events[events.length - 1].status : order.status;
      const idx = SIMULATION_SEQUENCE.indexOf(lastCheckpoint);
      checkpointStatus =
        idx >= 0 && idx < SIMULATION_SEQUENCE.length - 1
          ? SIMULATION_SEQUENCE[idx + 1]
          : 'delivered';
    }

    if (!checkpointStatus || !CHECKPOINT_LABELS[checkpointStatus]) {
      return res.status(400).json({ success: false, message: 'Valid shipping milestone is required' });
    }

    applyShippingCheckpoint(order, checkpointStatus, {
      courier: req.body.courier,
      awb: req.body.awb,
      location: req.body.location,
      note: req.body.note,
      estimatedDelivery: req.body.estimatedDelivery,
    });
    await order.save();
    await recordAudit(
      req.user?.name,
      `Shipping milestone: ${CHECKPOINT_LABELS[checkpointStatus]} (${order.shipping?.awb || 'No AWB'})`,
      order.orderId
    );
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

export const updatePaymentStatus = async (req, res, next) => {
  try {
    const order = await Order.findOneAndUpdate(
      { orderId: req.params.orderId.trim().toUpperCase() },
      { paymentStatus: req.body.paymentStatus },
      { new: true, runValidators: true }
    );
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    await recordAudit(req.user?.name, `Updated payment status to ${order.paymentStatus}`, order.orderId);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

export const updateReturnStatus = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    if (!['approved', 'rejected', 'refunded'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid return status' });
    }
    const order = await Order.findOne({ orderId: req.params.orderId.trim().toUpperCase() });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    order.returnRequest = {
      ...(order.returnRequest?.toObject ? order.returnRequest.toObject() : order.returnRequest || {}),
      status,
      adminNote: String(adminNote || '').trim(),
    };
    if (status === 'refunded') {
      order.paymentStatus = 'refunded';
    }
    await order.save();
    await recordAudit(req.user?.name, `Return ${status}`, order.orderId);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

/* ── 4. Users & Roles ── */
export const updateUserRole = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: req.body.role },
      { new: true, runValidators: true }
    ).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    await recordAudit(req.user?.name, `Changed user role to ${user.role}`, user.email);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

export const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    user.status = user.status === 'suspended' ? 'active' : 'suspended';
    await user.save();
    await recordAudit(req.user?.name, `Set user status to ${user.status}`, user.email);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

/* ── 5. Promos ── */
export const createPromo = async (req, res, next) => {
  try {
    const { code, discountPercent, description } = req.body;
    const pct = Number(discountPercent) > 1 ? Number(discountPercent) / 100 : Number(discountPercent);
    const promo = await PromoCode.create({
      code: code.trim().toUpperCase(),
      discountPercent: pct,
      description,
      isActive: true,
    });
    await recordAudit(req.user?.name, 'Created promo code', promo.code);
    res.status(201).json({ success: true, data: promo });
  } catch (err) {
    next(err);
  }
};

export const togglePromo = async (req, res, next) => {
  try {
    const promo = await PromoCode.findOne({ code: req.params.code.trim().toUpperCase() });
    if (!promo) {
      return res.status(404).json({ success: false, message: 'Promo code not found' });
    }
    promo.isActive = !promo.isActive;
    await promo.save();
    await recordAudit(req.user?.name, `${promo.isActive ? 'Activated' : 'Paused'} promo`, promo.code);
    res.json({ success: true, data: promo });
  } catch (err) {
    next(err);
  }
};

export const deletePromo = async (req, res, next) => {
  try {
    const promo = await PromoCode.findOneAndDelete({ code: req.params.code.trim().toUpperCase() });
    if (!promo) {
      return res.status(404).json({ success: false, message: 'Promo code not found' });
    }
    await recordAudit(req.user?.name, 'Deleted promo code', promo.code);
    res.json({ success: true, data: promo });
  } catch (err) {
    next(err);
  }
};

/* ── 6. Concierge Inquiries ── */
export const updateInquiryStatus = async (req, res, next) => {
  try {
    const inquiry = await ContactInquiry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }
    await recordAudit(req.user?.name, `Marked inquiry ${inquiry.status}`, inquiry.email);
    res.json({ success: true, data: inquiry });
  } catch (err) {
    next(err);
  }
};

/* ── 7. Video Reels CMS ── */
export const createVideo = async (req, res, next) => {
  try {
    const count = await VideoClip.countDocuments();
    const clip = await VideoClip.create({
      id: `clip-${Date.now().toString().slice(-4)}`,
      order: count + 1,
      tag: req.body.tag,
      title: req.body.title,
      subtitle: req.body.subtitle,
      duration: req.body.duration || '0:15',
      videoUrl: req.body.videoUrl,
      isActive: true,
    });
    await recordAudit(req.user?.name, 'Added video reel', clip.title);
    res.status(201).json({ success: true, data: clip });
  } catch (err) {
    next(err);
  }
};

export const toggleVideo = async (req, res, next) => {
  try {
    const clip = await VideoClip.findOne({ id: req.params.id });
    if (!clip) {
      return res.status(404).json({ success: false, message: 'Video clip not found' });
    }
    clip.isActive = !clip.isActive;
    await clip.save();
    await recordAudit(req.user?.name, 'Toggled video reel visibility', clip.title);
    res.json({ success: true, data: clip });
  } catch (err) {
    next(err);
  }
};

export const deleteVideo = async (req, res, next) => {
  try {
    const clip = await VideoClip.findOneAndDelete({ id: req.params.id });
    if (!clip) {
      return res.status(404).json({ success: false, message: 'Video clip not found' });
    }
    await deleteImageKitUrls([clip.videoUrl]);
    await recordAudit(req.user?.name, 'Removed video reel', clip.title);
    res.json({ success: true, data: clip });
  } catch (err) {
    next(err);
  }
};

/* ── 8. Newsletter Subscribers ── */
export const deleteSubscriber = async (req, res, next) => {
  try {
    const sub = await NewsletterSubscriber.findOneAndDelete({
      email: decodeURIComponent(req.params.email).toLowerCase(),
    });
    if (!sub) {
      return res.status(404).json({ success: false, message: 'Subscriber not found' });
    }
    await recordAudit(req.user?.name, 'Removed newsletter subscriber', sub.email);
    res.json({ success: true, data: sub });
  } catch (err) {
    next(err);
  }
};

/* ── 9. Audit Logs ── */
export const getAuditLogs = async (_req, res, next) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
};

/* ── 10. Order Delete, User Create/Delete, Store Settings ── */
export const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findOneAndDelete({ orderId: req.params.orderId.trim().toUpperCase() });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    await recordAudit(req.user?.name, 'Deleted order', order.orderId);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, city } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }
    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already exists' });
    }
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'customer',
      city: city || 'Mumbai',
    });
    await recordAudit(req.user?.name, `Created ${user.role} account`, user.email);
    res.status(201).json({
      success: true,
      data: { id: user._id, name: user.name, email: user.email, role: user.role, status: user.status },
    });
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (target.role === 'superadmin') {
      return res.status(403).json({ success: false, message: 'Cannot delete a Super Admin account' });
    }
    await User.findByIdAndDelete(req.params.id);
    await recordAudit(req.user?.name, 'Deleted user account', target.email);
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const settings = await SiteSettings.findOneAndUpdate(
      { key: 'global' },
      { ...req.body, key: 'global' },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    await recordAudit(req.user?.name, 'Updated store settings', 'SiteSettings');
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
};

/* ── 11. Hero Carousel CMS ── */
export const createCarouselSlide = async (req, res, next) => {
  try {
    const count = await CarouselSlide.countDocuments();
    const slide = await CarouselSlide.create({
      ...req.body,
      order: req.body.order !== undefined ? Number(req.body.order) : count + 1,
    });
    await recordAudit(req.user?.name, 'Added carousel slide', slide.title);
    res.status(201).json({ success: true, data: slide });
  } catch (err) {
    next(err);
  }
};

export const updateCarouselSlide = async (req, res, next) => {
  try {
    const existing = await CarouselSlide.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Carousel slide not found' });
    }
    const oldImage = existing.image;
    const slide = await CarouselSlide.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (oldImage && slide.image && oldImage !== slide.image) {
      deleteImageKitUrls([oldImage]);
    }
    await recordAudit(req.user?.name, 'Updated carousel slide', slide.title);
    res.json({ success: true, data: slide });
  } catch (err) {
    next(err);
  }
};

export const toggleCarouselSlide = async (req, res, next) => {
  try {
    const slide = await CarouselSlide.findById(req.params.id);
    if (!slide) {
      return res.status(404).json({ success: false, message: 'Carousel slide not found' });
    }
    slide.isActive = !slide.isActive;
    await slide.save();
    await recordAudit(req.user?.name, 'Toggled carousel slide', slide.title);
    res.json({ success: true, data: slide });
  } catch (err) {
    next(err);
  }
};

export const deleteCarouselSlide = async (req, res, next) => {
  try {
    const slide = await CarouselSlide.findByIdAndDelete(req.params.id);
    if (!slide) {
      return res.status(404).json({ success: false, message: 'Carousel slide not found' });
    }
    await deleteImageKitUrls([slide.image]);
    await recordAudit(req.user?.name, 'Deleted carousel slide', slide.title);
    res.json({ success: true, data: slide });
  } catch (err) {
    next(err);
  }
};

/* ── Reviews Moderation & Manual Seed ── */
async function recalculateProductRating(productId) {
  const approved = await Review.find({ productId, status: 'approved' }).select('rating');
  const reviewsCount = approved.length;
  const update = { reviewsCount };
  if (reviewsCount > 0) {
    const sum = approved.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    update.rating = Number((sum / reviewsCount).toFixed(1));
  }
  await Product.findOneAndUpdate({ id: productId }, update);
}

export const createReview = async (req, res, next) => {
  try {
    const { productId, userName, userEmail, rating, title, comment, verifiedPurchase } = req.body;
    const product = await Product.findOne({ id: productId });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    const review = await Review.create({
      productId,
      productName: product.name,
      userName: String(userName || 'Verified Customer').trim(),
      userEmail: String(userEmail || '').trim().toLowerCase(),
      rating: Math.min(5, Math.max(1, Number(rating || 5))),
      title: String(title || '').trim(),
      comment: String(comment || '').trim(),
      verifiedPurchase: Boolean(verifiedPurchase),
      status: 'approved',
      source: 'admin',
    });
    await recalculateProductRating(productId);
    await recordAudit(req.user?.name, 'Added product review', `${product.name} (${review.rating}★)`);
    res.status(201).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
};

export const updateReviewStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'pending', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid review status' });
    }
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    await recalculateProductRating(review.productId);
    await recordAudit(req.user?.name, `Review ${status}`, `${review.productName || review.productId} by ${review.userName}`);
    res.json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    await recalculateProductRating(review.productId);
    await recordAudit(req.user?.name, 'Deleted review', `${review.productName || review.productId} by ${review.userName}`);
    res.json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
};
