import { Schema, model, Document } from 'mongoose';

export interface ITestimonial extends Document {
  clientName: string;
  clientRole: string;
  clientCompany: string;
  clientAvatarUrl?: string;
  testimonialText: string;
  rating: number;
  projectLink?: string;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    clientName: {
      type: String,
      required: [true, 'Client name is required'],
      trim: true,
    },
    clientRole: {
      type: String,
      required: [true, 'Client role is required'],
      trim: true,
    },
    clientCompany: {
      type: String,
      required: [true, 'Client company is required'],
      trim: true,
    },
    clientAvatarUrl: {
      type: String,
      default: '',
      trim: true,
    },
    testimonialText: {
      type: String,
      required: [true, 'Testimonial text is required'],
      trim: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
    },
    projectLink: {
      type: String,
      trim: true,
    },
    isApproved: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

TestimonialSchema.index({ isApproved: 1, createdAt: -1 });

export const Testimonial = model<ITestimonial>('Testimonial', TestimonialSchema);
