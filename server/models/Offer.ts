import mongoose, { Schema, Document } from 'mongoose';

export interface IOfferDoc extends Document {
  title: string;
  description: string;
  badge?: string;
  image: string;
  ctaText: string;
  ctaUrl: string;
  startDate: string;
  endDate: string;
  priority: number;
  popupEnabled: boolean;
  isActive: boolean;
}

const OfferSchema = new Schema<IOfferDoc>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    badge: { type: String, default: 'Limited Time' },
    image: { type: String, default: '' },
    ctaText: { type: String, default: 'Inquire Now' },
    ctaUrl: { type: String, default: '/booking' },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    priority: { type: Number, default: 1 },
    popupEnabled: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const OfferModel = mongoose.models.Offer || mongoose.model<IOfferDoc>('Offer', OfferSchema);
