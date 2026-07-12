import { Router } from 'express';
import {
  getBlogs,
  getBlogBySlug,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog
} from '../controllers/blogController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// --- Public Endpoints ---
router.get('/', getBlogs);
router.get('/slug/:slug', getBlogBySlug);

// --- Administrative Endpoints (Protected by JWT check) ---
router.get('/:id', protect, getBlogById);
router.post('/', protect, createBlog);
router.put('/:id', protect, updateBlog);
router.delete('/:id', protect, deleteBlog);

export default router;
