import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, default: 0 },
    quantity: { type: Number, required: true, min: 1 },
    selectedColor: { type: String, required: true },
    engravingText: { type: String, maxlength: 16, default: '' },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    customer: {
      firstName: { type: String, required: true, trim: true },
      lastName: { type: String, trim: true, default: '' },
      email: { type: String, required: true, trim: true, lowercase: true },
      phone: { type: String, required: true, trim: true },
    },
    shippingAddress: {
      address: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, trim: true, default: '' },
      pincode: { type: String, required: true, trim: true },
    },
    engravingNotes: { type: String, trim: true, default: '' },
    paymentMethod: {
      type: String,
      required: true,
      enum: ['upi', 'card', 'cod'],
      default: 'upi',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentDetails: {
      razorpayOrderId: { type: String, trim: true, default: '' },
      razorpayPaymentId: { type: String, trim: true, default: '' },
      razorpaySignature: { type: String, trim: true, default: '' },
    },
    items: {
      type: [orderItemSchema],
      validate: [(v) => Array.isArray(v) && v.length > 0, 'Order must contain at least one item'],
    },
    promoCode: { type: String, uppercase: true, trim: true, default: null },
    subtotal: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    shippingCost: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['confirmed', 'calibrating', 'shipped', 'delivered', 'cancelled'],
      default: 'confirmed',
    },
    shipping: {
      courier: { type: String, trim: true, default: '' },
      awb: { type: String, trim: true, index: true, default: '' },
      estimatedDelivery: { type: Date, default: null },
      dispatchedAt: { type: Date, default: null },
      deliveredAt: { type: Date, default: null },
      currentLocation: { type: String, trim: true, default: '' },
      events: [
        {
          status: { type: String, trim: true, default: 'confirmed' },
          title: { type: String, trim: true, default: '' },
          location: { type: String, trim: true, default: '' },
          note: { type: String, trim: true, default: '' },
          timestamp: { type: Date, default: Date.now },
        },
      ],
    },
    cancelReason: { type: String, trim: true, default: '' },
    returnRequest: {
      status: {
        type: String,
        enum: ['none', 'requested', 'approved', 'rejected', 'refunded'],
        default: 'none',
      },
      reason: { type: String, trim: true, default: '' },
      refundUpi: { type: String, trim: true, default: '' },
      requestedAt: { type: Date, default: null },
      adminNote: { type: String, trim: true, default: '' },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
