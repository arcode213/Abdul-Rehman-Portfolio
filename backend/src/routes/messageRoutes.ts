import { Router } from 'express';
import {
  sendMessage,
  getMessages,
  markMessageRead,
  deleteMessage
} from '../controllers/messageController';
import { protect } from '../middleware/authMiddleware';
import { rateLimiter } from '../middleware/rateLimiter';

const router = Router();

// --- Public Ingestion Endpoint (Spam-protected by Upstash rate limiting) ---
// Limits visitor message submissions to a maximum of 5 requests per hour.
router.post('/', rateLimiter(5, 3600, 'contact'), sendMessage);

// --- Administrative Endpoints (Protected by JWT check) ---
router.get('/', protect, getMessages);
router.put('/:id/read', protect, markMessageRead);
router.delete('/:id', protect, deleteMessage);

export default router;
