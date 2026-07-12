import { Schema, model, Document, Types } from 'mongoose';

export interface IProject extends Document {
  title: string;
  slug: string;
  description: string;
  // Sanitized rich-text HTML (Tiptap output), scrubbed via utils/sanitize on
  // write and rendered with dangerouslySetInnerHTML on the public case-study page.
  richTextContent: string;
  coverImageUrl: string;
  galleryUrls: string[];
  categories: Types.ObjectId[];
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
  orderIndex: number;
  isFeatured: boolean;
  seoMetadata: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Project slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
    },
    richTextContent: {
      type: String,
      required: [true, 'Project case study / rich text content is required'],
    },
    coverImageUrl: {
      type: String,
      required: [true, 'Project cover image is required'],
    },
    galleryUrls: {
      type: [String],
      default: [],
    },
    categories: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Category',
      },
    ],
    techStack: {
      type: [String],
      required: [true, 'Tech stack tags are required'],
      validate: {
        validator: (v: string[]) => v.length > 0,
        message: 'A project must have at least one tech stack item',
      },
    },
    githubUrl: {
      type: String,
      trim: true,
    },
    liveUrl: {
      type: String,
      trim: true,
    },
    orderIndex: {
      type: Number,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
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

// Indexes for ultra-fast sorting, retrieval and slug queries.
// `slug` is already uniquely indexed via `unique: true` on the field.
ProjectSchema.index({ orderIndex: 1 });
ProjectSchema.index({ isFeatured: -1, orderIndex: 1 });

export const Project = model<IProject>('Project', ProjectSchema);
