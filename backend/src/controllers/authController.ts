import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { User } from '../models/User';
import { AppError } from '../utils/errors';
import {
  hashPassword,
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken
} from '../utils/auth';

// Helper to hash refresh token for secure DB comparison
const hashTokenString = (token: string): string => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

// Set refresh token cookie options.
// In production the admin panel and API are served from different origins
// (separate Vercel domains), so the refresh cookie must be SameSite=None to be
// sent on cross-site requests — which browsers only allow when Secure is also
// set. Locally everything is same-site on localhost, so keep the stricter
// SameSite=Strict (and Secure off, since dev is plain http).
const isProd = process.env.NODE_ENV === 'production';
const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: (isProd ? 'none' : 'strict') as 'none' | 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Please provide email and password', 400));
    }

    // Auto-seed admin user if no users exist (ideal for quick initial project start)
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      const defaultEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@dev.com';
      const defaultPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'password123';

      if (email === defaultEmail && password === defaultPassword) {
        const passwordHash = await hashPassword(defaultPassword);
        const newAdmin = await User.create({
          username: 'admin',
          email: defaultEmail,
          passwordHash,
        });

        const accessToken = generateAccessToken({ userId: newAdmin._id.toString(), role: 'admin' });
        const refreshToken = generateRefreshToken({ userId: newAdmin._id.toString() });

        newAdmin.refreshTokenHash = hashTokenString(refreshToken);
        await newAdmin.save();

        res.cookie('refreshToken', refreshToken, cookieOptions);
        res.status(200).json({
          success: true,
          message: 'Admin account seeded and logged in successfully!',
          accessToken,
          user: { id: newAdmin._id, username: newAdmin.username, email: newAdmin.email },
        });
        return;
      }
    }

    // Standard Login process
    const user = await User.findOne({ email });
    if (!user || !(await comparePassword(password, user.passwordHash))) {
      return next(new AppError('Invalid email or password', 401));
    }

    const accessToken = generateAccessToken({ userId: user._id.toString(), role: 'admin' });
    const refreshToken = generateRefreshToken({ userId: user._id.toString() });

    // Store secure hashed refresh token in database (RTR protection)
    user.refreshTokenHash = hashTokenString(refreshToken);
    user.lastLogin = new Date();
    await user.save();

    res.cookie('refreshToken', refreshToken, cookieOptions);

    res.status(200).json({
      success: true,
      accessToken,
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return next(new AppError('Access Denied. No refresh token cookie provided.', 401));
    }

    const decoded = verifyRefreshToken(refreshToken);
    if (!decoded || !decoded.userId) {
      res.clearCookie('refreshToken', cookieOptions);
      return next(new AppError('Session expired. Invalid refresh token.', 401));
    }

    const user = await User.findById(decoded.userId);
    if (!user || !user.refreshTokenHash) {
      res.clearCookie('refreshToken', cookieOptions);
      return next(new AppError('Session expired. User session revoked.', 401));
    }

    const currentHash = hashTokenString(refreshToken);

    // COMPROMISE DETECTION:
    // If the hash in the request cookie doesn't match the database token,
    // reuse is detected! Clear all database sessions of this user as precaution.
    if (user.refreshTokenHash !== currentHash) {
      user.refreshTokenHash = null;
      await user.save();
      res.clearCookie('refreshToken', cookieOptions);
      return next(new AppError('Security violation. Token reuse detected. Please re-login.', 401));
    }

    // Generate new Access Token + rotated Refresh Token
    const newAccessToken = generateAccessToken({ userId: user._id.toString(), role: 'admin' });
    const newRefreshToken = generateRefreshToken({ userId: user._id.toString() });

    user.refreshTokenHash = hashTokenString(newRefreshToken);
    await user.save();

    res.cookie('refreshToken', newRefreshToken, cookieOptions);

    res.status(200).json({
      success: true,
      accessToken: newAccessToken,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      const decoded = verifyRefreshToken(refreshToken);
      if (decoded && decoded.userId) {
        const user = await User.findById(decoded.userId);
        if (user) {
          user.refreshTokenHash = null;
          await user.save();
        }
      }
    }

    res.clearCookie('refreshToken', cookieOptions);
    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};
