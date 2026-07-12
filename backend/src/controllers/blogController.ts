import { Request, Response, NextFunction } from 'express';
import { Blog } from '../models/Blog';
import { AppError } from '../utils/errors';
import { getCache, setCache, invalidateCache } from '../utils/redis';
import { sanitizeHtml } from '../utils/sanitize';

export const getBlogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { tag, status } = req.query;
    const isAdminRequest = status !== undefined; // If state status query is requested, it is likely the CMS admin panel requesting drafts

    // Public list key caching
    const cacheKey = `blogs:list:tag_${tag || 'all'}:status_${status || 'published'}`;
    
    // Only query cached data for public visitor requests to preserve freshness of CMS draft queries
    if (!isAdminRequest) {
      const cachedData = await getCache(cacheKey);
      if (cachedData) {
        res.status(200).json({ success: true, fromCache: true, data: cachedData });
        return;
      }
    }

    const query: any = {};
    if (tag) {
      query.tags = tag as string;
    }

    // Default to published state for public queries.
    // `status=all` (admin only) returns both drafts and published.
    if (status && status !== 'all') {
      query.status = status;
    } else if (!status) {
      query.status = 'published';
    }

    const blogs = await Blog.find(query)
      .sort({ publishedAt: -1, createdAt: -1 });

    if (!isAdminRequest) {
      await setCache(cacheKey, blogs, 1800); // Cache public lists for 30 minutes
    }

    res.status(200).json({ success: true, data: blogs });
  } catch (error) {
    next(error);
  }
};

export const getBlogBySlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { slug } = req.params;
    const cacheKey = `blogs:slug:${slug}`;
    const cachedData = await getCache(cacheKey);

    if (cachedData) {
      res.status(200).json({ success: true, fromCache: true, data: cachedData });
      return;
    }

    const blog = await Blog.findOne({ slug });

    if (!blog) {
      return next(new AppError('Blog post not found', 404));
    }

    // Only allow public viewing if published
    if (blog.status === 'draft') {
      return next(new AppError('Blog is currently in draft mode.', 403));
    }

    await setCache(cacheKey, blog, 3600); // Cache articles for 1 hour

    res.status(200).json({ success: true, data: blog });
  } catch (error) {
    next(error);
  }
};

export const getBlogById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const blog = await Blog.findById(id);

    if (!blog) {
      return next(new AppError('Blog post not found', 404));
    }

    res.status(200).json({ success: true, data: blog });
  } catch (error) {
    next(error);
  }
};

export const createBlog = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { title, summary, markdownContent, coverImageUrl, tags, status, seoMetadata } = req.body;

    if (!title || !summary || !markdownContent || !coverImageUrl) {
      return next(new AppError('Please provide all required blog parameters.', 400));
    }

    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const blog = await Blog.create({
      title,
      slug,
      summary,
      markdownContent: sanitizeHtml(markdownContent),
      coverImageUrl,
      tags: tags || [],
      status: status || 'draft',
      publishedAt: status === 'published' ? new Date() : undefined,
      seoMetadata
    });

    await invalidateCache('blogs:*');

    res.status(201).json({ success: true, data: blog });
  } catch (error) {
    next(error);
  }
};

export const updateBlog = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const blog = await Blog.findById(id);

    if (!blog) {
      return next(new AppError('Blog post not found', 404));
    }

    const fields = ['title', 'summary', 'markdownContent', 'coverImageUrl', 'tags', 'status', 'seoMetadata'];
    
    const oldStatus = blog.status;

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        (blog as any)[field] = req.body[field];
      }
    });

    // Re-sanitize rich HTML content whenever it is updated.
    if (req.body.markdownContent !== undefined) {
      blog.markdownContent = sanitizeHtml(req.body.markdownContent);
    }

    if (req.body.title) {
      blog.slug = req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }

    // Set published timestamp if state shifts to published
    if (blog.status === 'published' && oldStatus === 'draft') {
      blog.publishedAt = new Date();
    }

    await blog.save();
    await invalidateCache('blogs:*');

    res.status(200).json({ success: true, data: blog });
  } catch (error) {
    next(error);
  }
};

export const deleteBlog = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const blog = await Blog.findByIdAndDelete(id);

    if (!blog) {
      return next(new AppError('Blog post not found', 404));
    }

    await invalidateCache('blogs:*');

    res.status(200).json({ success: true, message: 'Blog deleted successfully' });
  } catch (error) {
    next(error);
  }
};
