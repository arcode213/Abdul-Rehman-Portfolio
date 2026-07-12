import { Schema, model, Document } from 'mongoose';

export interface IMessage extends Document {
  name: string;
  email: string;
  subject: string;
  messageText: string;
  isRead: boolean;
  aiAnalysis?: {
    sentiment?: string;
    summary?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    name: {
      type: String,
      required: [true, 'Sender name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Sender email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    subject: {
      type: String,
      required: [true, 'Message subject is required'],
      trim: true,
    },
    messageText: {
      type: String,
      required: [true, 'Message body content is required'],
      trim: true,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    aiAnalysis: {
      sentiment: { type: String, trim: true },
      summary: { type: String, trim: true },
    },
  },
  {
    timestamps: true,
  }
);

MessageSchema.index({ createdAt: -1 });

export const Message = model<IMessage>('Message', MessageSchema);
