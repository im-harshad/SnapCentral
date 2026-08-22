import mongoose, { Schema, Document } from 'mongoose';

export interface IBookingDoc extends Document {
  bookingId: string;
  service: string;
  shootDays: number;
  startDate: string;
  endDate: string;
  dailyDuration: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  location: string;
  message: string;
  additionalRequirements?: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
  rejectReason?: string;
  rejectionNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBookingDoc>(
  {
    bookingId: { type: String, required: true, unique: true, index: true },
    service: { type: String, required: true, trim: true },
    shootDays: { type: Number, required: true, min: 1 },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    dailyDuration: { type: String, required: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    message: { type: String, trim: true, default: '' },
    additionalRequirements: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
    rejectReason: { type: String, default: '' },
    rejectionNote: { type: String, default: '' },
  },
  { timestamps: true }
);

export const BookingModel: mongoose.Model<IBookingDoc> = (mongoose.models.Booking as mongoose.Model<IBookingDoc>) || mongoose.model<IBookingDoc>('Booking', BookingSchema);
