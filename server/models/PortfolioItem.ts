import mongoose, { Schema, Document } from 'mongoose';

export interface IPortfolioItemDoc extends Document {
  title: string;
  description: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  thumbnailUrl: string;
  category: string;
  tags: string[];
  client?: string;
  location?: string;
  shootDate?: string;
  isFeatured: boolean;
  isVisible: boolean;
  sortOrder: number;
}

const PortfolioItemSchema = new Schema<IPortfolioItemDoc>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    mediaUrl: { type: String, required: true },
    thumbnailUrl: { type: String, default: '' },
    category: { type: String, required: true, index: true },
    tags: [{ type: String }],
    client: { type: String, default: '' },
    location: { type: String, default: '' },
    shootDate: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const PortfolioItemModel =
  mongoose.models.PortfolioItem || mongoose.model<IPortfolioItemDoc>('PortfolioItem', PortfolioItemSchema);
