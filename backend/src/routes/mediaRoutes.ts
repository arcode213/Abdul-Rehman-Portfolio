import { Router } from 'express';
import {
  getUploadSignature,
  registerMedia,
  listMedia,
  deleteMedia,
} from '../controllers/mediaController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// Secure signature endpoint - requires active admin JWT session
router.post('/signature', protect, getUploadSignature);

// Persistent media library (admin only)
router.get('/', protect, listMedia);
router.post('/', protect, registerMedia);
router.delete('/:id', protect, deleteMedia);

export default router;
