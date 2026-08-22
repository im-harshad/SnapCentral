import mongoose, { Schema, Document } from 'mongoose';

export interface IBookingActivityDoc extends Document {
  bookingId: string;
  action: string;
  oldStatus?: string;
  newStatus?: string;
  reason?: string;
  performedBy?: string;
  timestamp: Date;
}

const BookingActivitySchema = new Schema<IBookingActivityDoc>(
  {
    bookingId: { type: String, required: true, index: true },
    action: { type: String, required: true },
    oldStatus: { type: String },
    newStatus: { type: String },
    reason: { type: String },
    performedBy: { type: String, default: 'System' },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const BookingActivityModel =
  mongoose.models.BookingActivity || mongoose.model<IBookingActivityDoc>('BookingActivity', BookingActivitySchema);
