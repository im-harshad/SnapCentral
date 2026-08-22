import mongoose, { Schema, Document } from 'mongoose';

export interface IServiceDoc extends Document {
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  image: string;
  icon: string;
  category: string;
  features: string[];
  sortOrder: number;
  isActive: boolean;
}

const ServiceSchema = new Schema<IServiceDoc>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    shortDescription: { type: String, default: '' },
    image: { type: String, required: true },
    icon: { type: String, default: 'bi-camera' },
    category: { type: String, default: 'General' },
    features: [{ type: String }],
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ServiceModel = mongoose.models.Service || mongoose.model<IServiceDoc>('Service', ServiceSchema);
