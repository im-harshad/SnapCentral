import mongoose, { Schema, Document } from 'mongoose';

export interface ISiteSettingsDoc extends Document {
  businessName: string;
  tagline: string;
  logo: string;
  favicon?: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  businessHours: string;
  workingDays: string[];
  googleMapEmbed: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    twitter: string;
    youtube: string;
    behance: string;
    linkedin: string;
  };
  bookingNoticeDays: number;
  maxAdvanceBookingMonths: number;
  bookingDurations: string[];
}

const SiteSettingsSchema = new Schema<ISiteSettingsDoc>(
  {
    businessName: { type: String, default: 'SnapCentral' },
    tagline: { type: String, default: 'Cinematic Visual Storytelling & Luxury Photography' },
    logo: { type: String, default: '/images/logo.png' },
    favicon: { type: String, default: '/favicon.ico' },
    email: { type: String, default: 'contact@snapcentral.com' },
    phone: { type: String, default: '+1 (555) 234-5678' },
    whatsapp: { type: String, default: '+15552345678' },
    address: { type: String, default: '450 Studio Lane, Creative District, NY 10001' },
    businessHours: { type: String, default: 'Mon - Sat: 09:00 AM - 07:00 PM' },
    workingDays: {
      type: [String],
      default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    },
    googleMapEmbed: {
      type: String,
      default:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.215707164965!2d-73.9878484!3d40.7484405!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c259a9b3117469%3A0xd134e199a405a163!2sEmpire%20State%20Building!5e0!3m2!1sen!2sus!4v1600000000000',
    },
    socialLinks: {
      instagram: { type: String, default: 'https://instagram.com/snapcentral' },
      facebook: { type: String, default: 'https://facebook.com/snapcentral' },
      twitter: { type: String, default: 'https://twitter.com/snapcentral' },
      youtube: { type: String, default: 'https://youtube.com/snapcentral' },
      behance: { type: String, default: 'https://behance.net/snapcentral' },
      linkedin: { type: String, default: 'https://linkedin.com/company/snapcentral' },
    },
    bookingNoticeDays: { type: Number, default: 2 },
    maxAdvanceBookingMonths: { type: Number, default: 12 },
    bookingDurations: {
      type: [String],
      default: ['2 Hours', '5 Hours', '8 Hours', 'Full Day'],
    },
  },
  { timestamps: true }
);

export const SiteSettingsModel =
  mongoose.models.SiteSettings || mongoose.model<ISiteSettingsDoc>('SiteSettings', SiteSettingsSchema);
