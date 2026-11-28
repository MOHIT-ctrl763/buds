import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    edition: { type: String, trim: true, default: '' },
    tagline: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, required: true, min: 0 },
    discount: { type: String, trim: true, default: '' },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
    badge: { type: String, default: null },
    badgeType: { type: String, default: null },
    badgeColor: { type: String, default: '' },
    badgeIcon: { type: String, default: '' },
    category: {
      type: String,
      required: true,
      enum: ['Master Series', 'Haute Luxe', 'Everyday', 'Esports Pro'],
    },
    finish: { type: String, trim: true, default: '' },
    color: { type: String, required: true, trim: true },
    colors: [{ type: String }],
    driver: { type: String, default: '' },
    battery: { type: String, default: '' },
    bluetooth: { type: String, default: '' },
    latency: { type: String, default: '' },
    anc: { type: String, default: '' },
    waterproof: { type: String, default: '' },
    materials: { type: String, default: '' },
    image: { type: String, default: '' },
    images: {
      type: [{ type: String }],
      validate: [(v) => v.length <= 3, 'Maximum 3 product images allowed'],
      default: [],
    },
    highlightImages: {
      type: [{ type: String }],
      validate: [(v) => v.length <= 4, 'Maximum 4 highlight images allowed'],
      default: [],
    },
    videoUrl: { type: String, default: '' },
    description: { type: String, required: true },
    features: [{ type: String }],
    inTheBox: [{ type: String }],
    specs: { type: Map, of: String, default: {} },
    stock: { type: Number, default: 50, min: 0 },
    isActive: { type: Boolean, default: true },
    showInLineup: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
