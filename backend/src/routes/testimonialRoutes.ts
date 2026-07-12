import { Router } from 'express';
import {
  getTestimonials,
  getAllTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from '../controllers/testimonialController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// --- Public Endpoint (only approved testimonials) ---
router.get('/', getTestimonials);

// --- Administrative Endpoints (Protected by JWT check) ---
router.get('/all', protect, getAllTestimonials);
router.post('/', protect, createTestimonial);
router.put('/:id', protect, updateTestimonial);
router.delete('/:id', protect, deleteTestimonial);

export default router;
