import mongoose from 'mongoose';

const carouselSlideSchema = new mongoose.Schema(
  {
    order: { type: Number, default: 1 },
    eyebrow: { type: String, trim: true, default: '' },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, trim: true, default: '' },
    ctaText: { type: String, trim: true, default: 'SHOP NOW' },
    ctaLink: { type: String, trim: true, default: '/products' },
    badge: { type: String, trim: true, default: '' },
    bgClass: {
      type: String,
      default: 'bg-gradient-to-r from-[#b91c1c] via-[#dc2626] to-[#991b1b]',
    },
    watermark: { type: String, trim: true, default: 'rocKo' },
    image: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('CarouselSlide', carouselSlideSchema);
