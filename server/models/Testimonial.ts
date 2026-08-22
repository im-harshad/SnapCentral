import mongoose, { Schema, Document } from 'mongoose';

export interface ITestimonialDoc extends Document {
  name: string;
  photo: string;
  designation: string;
  company?: string;
  service?: string;
  testimonial: string;
  rating: number;
  isVisible: boolean;
  sortOrder: number;
}

const TestimonialSchema = new Schema<ITestimonialDoc>(
  {
    name: { type: String, required: true, trim: true },
    photo: { type: String, default: '' },
    designation: { type: String, default: 'Client' },
    company: { type: String, default: '' },
    service: { type: String, default: '' },
    testimonial: { type: String, required: true },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    isVisible: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const TestimonialModel =
  mongoose.models.Testimonial || mongoose.model<ITestimonialDoc>('Testimonial', TestimonialSchema);
