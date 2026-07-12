import { Router } from 'express';
import {
  getProjects,
  getProjectBySlug,
  createProject,
  updateProject,
  deleteProject,
  reorderProjects,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/projectController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// --- Public Endpoints ---
router.get('/', getProjects);
router.get('/categories', getCategories);
router.get('/slug/:slug', getProjectBySlug);

// --- Administrative Endpoints (Protected by JWT check) ---
router.post('/', protect, createProject);
router.put('/reorder', protect, reorderProjects);
router.put('/:id', protect, updateProject);
router.delete('/:id', protect, deleteProject);

router.post('/categories', protect, createCategory);
router.put('/categories/:id', protect, updateCategory);
router.delete('/categories/:id', protect, deleteCategory);

export default router;
