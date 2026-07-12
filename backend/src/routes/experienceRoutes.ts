import { Router } from 'express';
import {
  getExperiences,
  createExperience,
  updateExperience,
  deleteExperience,
  reorderExperiences,
} from '../controllers/experienceController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// --- Public Endpoint ---
router.get('/', getExperiences);

// --- Administrative Endpoints (Protected by JWT check) ---
router.post('/', protect, createExperience);
router.put('/reorder', protect, reorderExperiences);
router.put('/:id', protect, updateExperience);
router.delete('/:id', protect, deleteExperience);

export default router;
