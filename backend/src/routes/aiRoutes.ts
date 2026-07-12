import { Router } from 'express';
import { chat } from '../controllers/aiController';
import { rateLimiter } from '../middleware/rateLimiter';

const router = Router();

// Public chat endpoint — limited to 10 requests per minute per IP.
router.post('/chat', rateLimiter(10, 60, 'ai-chat'), chat);

export default router;
