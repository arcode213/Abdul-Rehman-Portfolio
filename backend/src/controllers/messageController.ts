import { Request, Response, NextFunction } from 'express';
import { Message } from '../models/Message';
import { AppError } from '../utils/errors';
import { analyzeIncomingMessage } from '../services/geminiService';
import { sendContactNotification } from '../services/emailService';

export const sendMessage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, subject, messageText } = req.body;

    if (!name || !email || !subject || !messageText) {
      return next(new AppError('Please supply name, email, subject, and message text.', 400));
    }

    // Call Gemini Free Tier AI Service to evaluate the message
    const analysis = await analyzeIncomingMessage(name, email, subject, messageText);

    const message = await Message.create({
      name,
      email,
      subject,
      messageText,
      aiAnalysis: {
        sentiment: analysis.sentiment,
        summary: analysis.summary,
      },
    });

    // Fire-and-forget email notification to admin (don't block the response)
    sendContactNotification(
      name,
      email,
      subject,
      messageText,
      analysis.sentiment
    ).catch((err: any) => console.error('Email notification failed:', err.message));

    res.status(201).json({
      success: true,
      message: 'Message sent successfully! Thank you for reaching out.',
      data: {
        id: message._id,
        aiSentiment: message.aiAnalysis?.sentiment,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMessages = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
};

export const markMessageRead = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { isRead } = req.body;

    if (isRead === undefined) {
      return next(new AppError('Please provide isRead read status.', 400));
    }

    const message = await Message.findByIdAndUpdate(id, { isRead }, { new: true });

    if (!message) {
      return next(new AppError('Message not found', 404));
    }

    res.status(200).json({
      success: true,
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMessage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const message = await Message.findByIdAndDelete(id);

    if (!message) {
      return next(new AppError('Message not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Message deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
