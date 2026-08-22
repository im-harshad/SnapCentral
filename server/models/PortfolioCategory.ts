import mongoose, { Schema, Document } from 'mongoose';

export interface IPortfolioCategoryDoc extends Document {
  name: string;
  slug: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
}

const PortfolioCategorySchema = new Schema<IPortfolioCategoryDoc>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const PortfolioCategoryModel =
  mongoose.models.PortfolioCategory ||
  mongoose.model<IPortfolioCategoryDoc>('PortfolioCategory', PortfolioCategorySchema);
