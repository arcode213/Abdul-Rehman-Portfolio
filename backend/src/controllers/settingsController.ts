import { Request, Response, NextFunction } from 'express';
import { Settings } from '../models/Settings';
import { AppError } from '../utils/errors';
import { getCache, setCache, invalidateCache } from '../utils/redis';

const SETTINGS_CACHE_KEY = 'settings:global';

/**
 * Get the singleton settings document.
 * If none exists yet, create one with schema defaults.
 */
export const getSettings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const cachedData = await getCache(SETTINGS_CACHE_KEY);
    if (cachedData) {
      res.status(200).json({ success: true, fromCache: true, data: cachedData });
      return;
    }

    let settings = await Settings.findOne();

    // Auto-seed a default settings document if one doesn't exist
    if (!settings) {
      settings = await Settings.create({});
    }

    await setCache(SETTINGS_CACHE_KEY, settings, 86400); // Cache for 24 hours

    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

/**
 * Update the singleton settings document.
 * Accepts partial updates — only supplied fields are overwritten.
 */
export const updateSettings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    let settings = await Settings.findOne();

    if (!settings) {
      settings = await Settings.create({});
    }

    // Deep-merge nested objects so partial updates don't wipe siblings
    const sections = ['siteMeta', 'heroSection', 'aboutSection', 'contactInfo', 'socialLinks', 'themeConfig'] as const;

    sections.forEach((section) => {
      if (req.body[section] && typeof req.body[section] === 'object') {
        const existing = (settings as any)[section]?.toObject?.() || (settings as any)[section] || {};
        (settings as any)[section] = { ...existing, ...req.body[section] };
      }
    });

    // Handle top-level scalar fields
    if (req.body.resumeUrl !== undefined) {
      settings.resumeUrl = req.body.resumeUrl;
    }

    await settings.save();
    await invalidateCache(SETTINGS_CACHE_KEY);

    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};
