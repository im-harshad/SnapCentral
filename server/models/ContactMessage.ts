import mongoose, { Schema, Document } from 'mongoose';

export interface IContactMessageDoc extends Document {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'New' | 'Read' | 'Resolved';
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ContactMessageSchema = new Schema<IContactMessageDoc>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '', trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['New', 'Read', 'Resolved'],
      default: 'New',
      index: true,
    },
    adminNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const ContactMessageModel =
  mongoose.models.ContactMessage || mongoose.model<IContactMessageDoc>('ContactMessage', ContactMessageSchema);
