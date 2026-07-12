import { Request, Response, NextFunction } from 'express';
import { Skill } from '../models/Skill';
import { AppError } from '../utils/errors';
import { getCache, setCache, invalidateCache } from '../utils/redis';

export const getSkills = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { category, featured } = req.query;

    const cacheKey = `skills:list:cat_${category || 'all'}:feat_${featured || 'all'}`;
    const cachedData = await getCache(cacheKey);

    if (cachedData) {
      res.status(200).json({ success: true, fromCache: true, data: cachedData });
      return;
    }

    const query: any = {};
    if (category) query.category = category as string;
    if (featured === 'true') query.isFeatured = true;

    const skills = await Skill.find(query).sort({ category: 1, name: 1 });
    await setCache(cacheKey, skills, 86400); // Cache for 24 hours

    res.status(200).json({ success: true, data: skills });
  } catch (error) {
    next(error);
  }
};

export const createSkill = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, proficiency, category, iconName, isFeatured } = req.body;

    if (!name || proficiency === undefined || !category) {
      return next(new AppError('Name, proficiency, and category are required.', 400));
    }

    const skill = await Skill.create({ name, proficiency, category, iconName, isFeatured });
    await invalidateCache('skills:*');

    res.status(201).json({ success: true, data: skill });
  } catch (error) {
    next(error);
  }
};

export const updateSkill = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const skill = await Skill.findById(id);

    if (!skill) {
      return next(new AppError('Skill not found', 404));
    }

    const fields = ['name', 'proficiency', 'category', 'iconName', 'isFeatured'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        (skill as any)[field] = req.body[field];
      }
    });

    await skill.save();
    await invalidateCache('skills:*');

    res.status(200).json({ success: true, data: skill });
  } catch (error) {
    next(error);
  }
};

export const deleteSkill = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const skill = await Skill.findByIdAndDelete(id);

    if (!skill) {
      return next(new AppError('Skill not found', 404));
    }

    await invalidateCache('skills:*');

    res.status(200).json({ success: true, message: 'Skill deleted successfully' });
  } catch (error) {
    next(error);
  }
};
