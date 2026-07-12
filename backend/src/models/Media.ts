import { Schema, model, Document } from 'mongoose';

export interface IMedia extends Document {
  url: string;
  publicId: string;
  filename: string;
  folder: string;
  bytes: number;
  format: string;
  resourceType: string;
  createdAt: Date;
  updatedAt: Date;
}

const MediaSchema = new Schema<IMedia>(
  {
    url: {
      type: String,
      required: [true, 'Media URL is required'],
      trim: true,
    },
    publicId: {
      type: String,
      required: [true, 'Cloudinary public ID is required'],
      unique: true,
      trim: true,
    },
    filename: {
      type: String,
      default: '',
      trim: true,
    },
    folder: {
      type: String,
      default: 'portfolio',
      trim: true,
      index: true,
    },
    bytes: {
      type: Number,
      default: 0,
    },
    format: {
      type: String,
      default: '',
      trim: true,
    },
    resourceType: {
      type: String,
      default: 'image',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

MediaSchema.index({ createdAt: -1 });

export const Media = model<IMedia>('Media', MediaSchema);
