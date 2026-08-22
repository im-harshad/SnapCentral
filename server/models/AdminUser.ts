import mongoose, { Schema, Document } from 'mongoose';

export interface IAdminUserDoc extends Document {
  name: string;
  email: string;
  password: string;
  role: string;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AdminUserSchema = new Schema<IAdminUserDoc>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, default: 'admin' },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

export const AdminUserModel = mongoose.models.AdminUser || mongoose.model<IAdminUserDoc>('AdminUser', AdminUserSchema);
