import { Schema, model, Document } from 'mongoose';

export interface IExperience extends Document {
  role: string;
  company: string;
  duration: string;
  description: string;
  tags: string[];
  orderIndex: number;
  createdAt: Date;
  updatedAt: Date;
}

const ExperienceSchema = new Schema<IExperience>(
  {
    role: {
      type: String,
      required: [true, 'Role title is required'],
      trim: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    duration: {
      type: String,
      required: [true, 'Duration is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    orderIndex: {
      type: Number,
      default: 0,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

ExperienceSchema.index({ orderIndex: 1, createdAt: -1 });

export const Experience = model<IExperience>('Experience', ExperienceSchema);
