import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    brandName: { type: String, default: 'Aud' },
    announcementText: {
      type: String,
      default: 'Complimentary White-Glove Delivery & Free Bespoke Laser Engraving on All Orders',
    },
    supportPhone: { type: String, default: '1800-267-6621' },
    supportEmail: { type: String, default: 'support@aud-audio.com' },
    deliveryPromise: { type: String, default: 'Complimentary 48H White-Glove Delivery' },
    maintenanceMode: { type: Boolean, default: false },
    storyCategories: {
      type: [
        {
          label: { type: String, trim: true, default: '' },
          image: { type: String, trim: true, default: '' },
          link: { type: String, trim: true, default: '/products' },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.model('SiteSettings', siteSettingsSchema);
