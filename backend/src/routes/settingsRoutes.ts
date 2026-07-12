import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// --- Public Endpoints ---
router.get('/', getSettings);

// --- Administrative Endpoints (Protected by JWT check) ---
router.put('/', protect, updateSettings);

export default router;
