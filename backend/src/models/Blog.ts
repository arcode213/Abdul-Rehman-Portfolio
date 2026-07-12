import { Schema, model, Document } from 'mongoose';

export interface IBlog extends Document {
  title: string;
  slug: string;
  summary: string;
  // Despite the name, this stores sanitized rich-text HTML (Tiptap output),
  // scrubbed via utils/sanitize on write and rendered with dangerouslySetInnerHTML.
  markdownContent: string;
  coverImageUrl: string;
  tags: string[];
  status: 'draft' | 'published';
  publishedAt?: Date;
  seoMetadata: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const BlogSchema = new Schema<IBlog>(
  {
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Blog slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    summary: {
      type: String,
      required: [true, 'Blog summary is required'],
      trim: true,
    },
    markdownContent: {
      type: String,
      required: [true, 'Blog markdown content is required'],
    },
    coverImageUrl: {
      type: String,
      required: [true, 'Blog cover image is required'],
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
      index: true,
    },
    publishedAt: {
      type: Date,
    },
    seoMetadata: {
      metaTitle: { type: String, trim: true },
      metaDescription: { type: String, trim: true },
      keywords: { type: [String], default: [] },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes ( `slug` is already uniquely indexed via `unique: true` on the field )
BlogSchema.index({ status: 1, publishedAt: -1 });

export const Blog = model<IBlog>('Blog', BlogSchema);
