import mongoose, { Schema, Document } from 'mongoose';

export interface ISeoSettingsDoc extends Document {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonicalUrl: string;
  robotsTxt: string;
}

const SeoSettingsSchema = new Schema<ISeoSettingsDoc>(
  {
    metaTitle: {
      type: String,
      default: 'SnapCentral — Cinematic Photography Studio & Visual Storytelling',
    },
    metaDescription: {
      type: String,
      default:
        'SnapCentral delivers editorial luxury photography for weddings, fashion, corporate, portraits, and events. Book your bespoke shoot today.',
    },
    metaKeywords: {
      type: String,
      default: 'photography, wedding photographer, luxury portraits, event photography, editorial, SnapCentral',
    },
    ogTitle: {
      type: String,
      default: 'SnapCentral — Cinematic Photography Studio',
    },
    ogDescription: {
      type: String,
      default: 'Crafting timeless, cinematic photographic narratives with uncompromising artistic direction.',
    },
    ogImage: {
      type: String,
      default: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=1200&q=80',
    },
    canonicalUrl: {
      type: String,
      default: 'https://snapcentral.com',
    },
    robotsTxt: {
      type: String,
      default: 'User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: https://snapcentral.com/sitemap.xml',
    },
  },
  { timestamps: true }
);

export const SeoSettingsModel =
  mongoose.models.SeoSettings || mongoose.model<ISeoSettingsDoc>('SeoSettings', SeoSettingsSchema);
