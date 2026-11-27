import mongoose from 'mongoose';

const videoClipSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    order: { type: Number, required: true, default: 1 },
    tag: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('VideoClip', videoClipSchema);
