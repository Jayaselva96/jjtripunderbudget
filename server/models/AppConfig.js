import mongoose from 'mongoose';

const appConfigSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    appName: { type: String, default: 'TRUNDET', trim: true },
    tagline: { type: String, default: 'Explore More • Spend Less', trim: true },
    logoUrl: { type: String, default: '', trim: true },
    websiteLogoUrl: { type: String, default: '', trim: true },
    announcement: { type: String, default: '', trim: true },
    announcementActive: { type: Boolean, default: false },
    contentVersion: { type: Number, default: 1 },
    latestVersion: { type: String, default: '1.1.0', trim: true },
    minSupportedVersion: { type: String, default: '1.0.0', trim: true },
    updateMessage: { type: String, default: 'A newer version of TRUNDET is available with improvements and fixes.', trim: true },
    updateMandatory: { type: Boolean, default: false },
    playStoreUrl: {
      type: String,
      default: 'https://play.google.com/store/apps/details?id=com.jjtripunderbudget.app',
      trim: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('AppConfig', appConfigSchema);
