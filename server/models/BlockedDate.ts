import mongoose, { Schema, Document } from 'mongoose';

export interface IBlockedDateDoc extends Document {
  startDate: string;
  endDate: string;
  reason: string;
  createdAt: Date;
}

const BlockedDateSchema = new Schema<IBlockedDateDoc>(
  {
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    reason: { type: String, default: 'Unavailable' },
  },
  { timestamps: true }
);

export const BlockedDateModel =
  mongoose.models.BlockedDate || mongoose.model<IBlockedDateDoc>('BlockedDate', BlockedDateSchema);
