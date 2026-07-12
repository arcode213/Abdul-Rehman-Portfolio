import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/auth';
import { User, IUser } from '../models/User';
import { AppError } from '../utils/errors';

export interface AuthenticatedRequest extends Request {
  user?: IUser;
}

export const protect = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new AppError('Not authorized. No access token provided.', 401));
    }

    const decoded = verifyAccessToken(token);

    if (!decoded || !decoded.userId) {
      return next(new AppError('Not authorized. Access token is invalid or has expired.', 401));
    }

    const user = await User.findById(decoded.userId).select('-passwordHash');

    if (!user) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    req.user = user;
    next();
  } catch (error) {
    next(new AppError('Authentication failed.', 401));
  }
};
