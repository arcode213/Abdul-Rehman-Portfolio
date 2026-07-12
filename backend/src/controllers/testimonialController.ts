import { Request, Response, NextFunction } from 'express';
import { Testimonial } from '../models/Testimonial';
import { AppError } from '../utils/errors';
import { getCache, setCache, invalidateCache } from '../utils/redis';

/**
 * Get all approved testimonials (public).
 */
export const getTestimonials = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const cacheKey = 'testimonials:approved';
    const cachedData = await getCache(cacheKey);

    if (cachedData) {
      res.status(200).json({ success: true, fromCache: true, data: cachedData });
      return;
    }

    const testimonials = await Testimonial.find({ isApproved: true }).sort({ createdAt: -1 });
    await setCache(cacheKey, testimonials, 3600); // Cache for 1 hour

    res.status(200).json({ success: true, data: testimonials });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all testimonials including unapproved (admin).
 */
export const getAllTestimonials = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const testimonials = await Testimonial.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: testimonials });
  } catch (error) {
    next(error);
  }
};

export const createTestimonial = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { clientName, clientRole, clientCompany, clientAvatarUrl, testimonialText, rating, projectLink } = req.body;

    if (!clientName || !clientRole || !clientCompany || !testimonialText || !rating) {
      return next(new AppError('Please provide all required testimonial fields.', 400));
    }

    const testimonial = await Testimonial.create({
      clientName,
      clientRole,
      clientCompany,
      clientAvatarUrl,
      testimonialText,
      rating,
      projectLink,
      isApproved: true, // Admin-created testimonials are auto-approved
    });

    await invalidateCache('testimonials:*');

    res.status(201).json({ success: true, data: testimonial });
  } catch (error) {
    next(error);
  }
};

export const updateTestimonial = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const testimonial = await Testimonial.findById(id);

    if (!testimonial) {
      return next(new AppError('Testimonial not found', 404));
    }

    const fields = ['clientName', 'clientRole', 'clientCompany', 'clientAvatarUrl', 'testimonialText', 'rating', 'projectLink', 'isApproved'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        (testimonial as any)[field] = req.body[field];
      }
    });

    await testimonial.save();
    await invalidateCache('testimonials:*');

    res.status(200).json({ success: true, data: testimonial });
  } catch (error) {
    next(error);
  }
};

export const deleteTestimonial = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const testimonial = await Testimonial.findByIdAndDelete(id);

    if (!testimonial) {
      return next(new AppError('Testimonial not found', 404));
    }

    await invalidateCache('testimonials:*');

    res.status(200).json({ success: true, message: 'Testimonial deleted successfully' });
  } catch (error) {
    next(error);
  }
};
