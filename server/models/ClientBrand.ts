import mongoose, { Schema, Document } from 'mongoose';

export interface IClientBrandDoc extends Document {
  name: string;
  logo: string;
  website?: string;
  sortOrder: number;
  isActive: boolean;
}

const ClientBrandSchema = new Schema<IClientBrandDoc>(
  {
    name: { type: String, required: true, trim: true },
    logo: { type: String, required: true },
    website: { type: String, default: '' },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ClientBrandModel =
  mongoose.models.ClientBrand || mongoose.model<IClientBrandDoc>('ClientBrand', ClientBrandSchema);
