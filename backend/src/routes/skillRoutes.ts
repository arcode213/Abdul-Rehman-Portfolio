import { Router } from 'express';
import {
  getSkills,
  createSkill,
  updateSkill,
  deleteSkill,
} from '../controllers/skillController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// --- Public Endpoint ---
router.get('/', getSkills);

// --- Administrative Endpoints (Protected by JWT check) ---
router.post('/', protect, createSkill);
router.put('/:id', protect, updateSkill);
router.delete('/:id', protect, deleteSkill);

export default router;
