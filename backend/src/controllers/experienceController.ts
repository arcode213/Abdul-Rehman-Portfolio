import { Request, Response, NextFunction } from 'express';
import { Experience } from '../models/Experience';
import { AppError } from '../utils/errors';
import { getCache, setCache, invalidateCache } from '../utils/redis';

export const getExperiences = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const cacheKey = 'experiences:list';
    const cachedData = await getCache(cacheKey);

    if (cachedData) {
      res.status(200).json({ success: true, fromCache: true, data: cachedData });
      return;
    }

    const experiences = await Experience.find().sort({ orderIndex: 1, createdAt: -1 });
    await setCache(cacheKey, experiences, 86400); // Cache for 24 hours

    res.status(200).json({ success: true, data: experiences });
  } catch (error) {
    next(error);
  }
};

export const createExperience = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { role, company, duration, description, tags } = req.body;

    if (!role || !company || !duration || !description) {
      return next(new AppError('Role, company, duration, and description are required.', 400));
    }

    // Append new entries to the bottom of the timeline.
    const last = await Experience.findOne().sort({ orderIndex: -1 });
    const orderIndex = last ? last.orderIndex + 1 : 0;

    const experience = await Experience.create({
      role,
      company,
      duration,
      description,
      tags: tags || [],
      orderIndex,
    });

    await invalidateCache('experiences:*');

    res.status(201).json({ success: true, data: experience });
  } catch (error) {
    next(error);
  }
};

export const updateExperience = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const experience = await Experience.findById(id);

    if (!experience) {
      return next(new AppError('Experience not found', 404));
    }

    const fields = ['role', 'company', 'duration', 'description', 'tags'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        (experience as any)[field] = req.body[field];
      }
    });

    await experience.save();
    await invalidateCache('experiences:*');

    res.status(200).json({ success: true, data: experience });
  } catch (error) {
    next(error);
  }
};

export const deleteExperience = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const experience = await Experience.findByIdAndDelete(id);

    if (!experience) {
      return next(new AppError('Experience not found', 404));
    }

    await invalidateCache('experiences:*');

    res.status(200).json({ success: true, message: 'Experience deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const reorderExperiences = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { orders } = req.body; // Expects [{ id: string, orderIndex: number }]

    if (!orders || !Array.isArray(orders)) {
      return next(new AppError('Reorder data must be an array of order offsets.', 400));
    }

    const bulkOps = orders.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { orderIndex: item.orderIndex } },
      },
    }));

    await Experience.bulkWrite(bulkOps);
    await invalidateCache('experiences:*');

    res.status(200).json({ success: true, message: 'Experience order updated successfully.' });
  } catch (error) {
    next(error);
  }
};
