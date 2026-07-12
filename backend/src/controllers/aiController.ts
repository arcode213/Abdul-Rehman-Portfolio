import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { generateChatResponse, ChatTurn } from '../services/geminiService';

export const chat = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { message, history } = req.body as { message?: string; history?: ChatTurn[] };

    if (!message || typeof message !== 'string' || !message.trim()) {
      return next(new AppError('A non-empty "message" is required.', 400));
    }

    if (message.length > 1000) {
      return next(new AppError('Message is too long (max 1000 characters).', 400));
    }

    const safeHistory: ChatTurn[] = Array.isArray(history)
      ? history
          .filter((t) => t && (t.role === 'user' || t.role === 'ai') && typeof t.text === 'string')
          .slice(-8)
      : [];

    const response = await generateChatResponse(message.trim(), safeHistory);

    res.status(200).json({ success: true, response });
  } catch (error) {
    next(error);
  }
};
