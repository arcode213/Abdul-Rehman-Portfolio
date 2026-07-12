import { Request, Response, NextFunction } from 'express';
import { Project } from '../models/Project';
import { Category } from '../models/Category';
import { AppError } from '../utils/errors';
import { getCache, setCache, invalidateCache } from '../utils/redis';
import { sanitizeHtml } from '../utils/sanitize';

// --- Category Administrative Control ---

export const getCategories = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const cacheKey = 'categories:list';
    const cachedData = await getCache(cacheKey);

    if (cachedData) {
      res.status(200).json({ success: true, fromCache: true, data: cachedData });
      return;
    }

    const categories = await Category.find().sort({ name: 1 });
    await setCache(cacheKey, categories, 86400); // Cache for 24h

    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return next(new AppError('Category name is required.', 400));
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const category = await Category.create({ name, slug, description });

    await invalidateCache('categories:list');

    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const category = await Category.findById(id);
    if (!category) {
      return next(new AppError('Category not found', 404));
    }

    if (name !== undefined) {
      category.name = name;
      category.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
    if (description !== undefined) {
      category.description = description;
    }

    await category.save();

    // A renamed slug changes project filtering, so clear project lists too.
    await invalidateCache('categories:list');
    await invalidateCache('projects:*');

    res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const category = await Category.findByIdAndDelete(id);

    if (!category) {
      return next(new AppError('Category not found', 404));
    }

    await invalidateCache('categories:list');
    res.status(200).json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// --- Project Operations ---

export const getProjects = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { category, featured } = req.query;

    const cacheKey = `projects:list:cat_${category || 'all'}:feat_${featured || 'all'}`;
    const cachedData = await getCache(cacheKey);

    if (cachedData) {
      res.status(200).json({ success: true, fromCache: true, data: cachedData });
      return;
    }

    const query: any = {};

    if (category) {
      const catObj = await Category.findOne({ slug: category as string });
      if (catObj) {
        query.categories = catObj._id;
      }
    }

    if (featured === 'true') {
      query.isFeatured = true;
    }

    const projects = await Project.find(query)
      .populate('categories', 'name slug')
      .sort({ orderIndex: 1, createdAt: -1 });

    await setCache(cacheKey, projects, 3600); // Cache public lists for 1 hour

    res.status(200).json({ success: true, data: projects });
  } catch (error) {
    next(error);
  }
};

export const getProjectBySlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { slug } = req.params;
    const cacheKey = `projects:slug:${slug}`;
    const cachedData = await getCache(cacheKey);

    if (cachedData) {
      res.status(200).json({ success: true, fromCache: true, data: cachedData });
      return;
    }

    const project = await Project.findOne({ slug }).populate('categories', 'name slug');

    if (!project) {
      return next(new AppError('Project not found', 404));
    }

    await setCache(cacheKey, project, 3600);

    res.status(200).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

export const createProject = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { title, description, richTextContent, coverImageUrl, galleryUrls, categories, techStack, githubUrl, liveUrl, isFeatured, seoMetadata } = req.body;

    if (!title || !description || !richTextContent || !coverImageUrl || !techStack) {
      return next(new AppError('Please supply all required project parameters.', 400));
    }

    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    
    // Find next order index to append project to bottom of list
    const lastProject = await Project.findOne().sort({ orderIndex: -1 });
    const orderIndex = lastProject ? lastProject.orderIndex + 1 : 0;

    const project = await Project.create({
      title,
      slug,
      description,
      richTextContent: sanitizeHtml(richTextContent),
      coverImageUrl,
      galleryUrls,
      categories,
      techStack,
      githubUrl,
      liveUrl,
      orderIndex,
      isFeatured,
      seoMetadata
    });

    // Invalidate cached query lists
    await invalidateCache('projects:*');

    res.status(201).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const project = await Project.findById(id);

    if (!project) {
      return next(new AppError('Project not found', 404));
    }

    const fields = [
      'title', 'description', 'richTextContent', 'coverImageUrl', 'galleryUrls',
      'categories', 'techStack', 'githubUrl', 'liveUrl', 'isFeatured', 'seoMetadata'
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        (project as any)[field] = req.body[field];
      }
    });

    // Re-sanitize rich HTML content whenever it is updated.
    if (req.body.richTextContent !== undefined) {
      project.richTextContent = sanitizeHtml(req.body.richTextContent);
    }

    // Update slug if title changed
    if (req.body.title) {
      project.slug = req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }

    await project.save();

    // Invalidate caches
    await invalidateCache('projects:*');

    res.status(200).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const project = await Project.findByIdAndDelete(id);

    if (!project) {
      return next(new AppError('Project not found', 404));
    }

    await invalidateCache('projects:*');

    res.status(200).json({ success: true, message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const reorderProjects = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { orders } = req.body; // Expects [{ id: string, orderIndex: number }]

    if (!orders || !Array.isArray(orders)) {
      return next(new AppError('Reorder data must be an array of order offsets.', 400));
    }

    // Write bulk writes to Mongo
    const bulkOps = orders.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { orderIndex: item.orderIndex } }
      }
    }));

    await Project.bulkWrite(bulkOps);
    await invalidateCache('projects:*');

    res.status(200).json({ success: true, message: 'Project orders updated successfully.' });
  } catch (error) {
    next(error);
  }
};
