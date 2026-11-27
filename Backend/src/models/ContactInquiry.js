import mongoose from 'mongoose';

const contactInquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    orderId: { type: String, trim: true, default: '' },
    topic: {
      type: String,
      enum: [
        'Bespoke Inquiry',
        '3-Year Warranty Claim',
        'Bespoke Engraving',
        'Acoustic Tuning Setup',
      ],
      default: 'Bespoke Inquiry',
    },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'resolved'],
      default: 'open',
    },
  },
  { timestamps: true }
);

export default mongoose.model('ContactInquiry', contactInquirySchema);
