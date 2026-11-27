import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    brandName: { type: String, default: 'rocKo Atelier' },
    announcementText: {
      type: String,
      default: 'Complimentary White-Glove Delivery & Free Bespoke Laser Engraving on All Orders',
    },
    supportPhone: { type: String, default: '1800-267-6621' },
    supportEmail: { type: String, default: 'concierge@rocko-audio.com' },
    deliveryPromise: { type: String, default: 'Complimentary 48H White-Glove Delivery' },
    maintenanceMode: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('SiteSettings', siteSettingsSchema);
