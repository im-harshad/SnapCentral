import mongoose, { Schema, Document } from 'mongoose';

export interface ISiteContentDoc extends Document {
  key: string;
  data: any;
  updatedAt: Date;
}

const SiteContentSchema = new Schema<ISiteContentDoc>(
  {
    key: { type: String, required: true, unique: true, index: true },
    data: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const SiteContentModel =
  mongoose.models.SiteContent || mongoose.model<ISiteContentDoc>('SiteContent', SiteContentSchema);
