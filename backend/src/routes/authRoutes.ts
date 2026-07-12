import { Router } from 'express';
import { login, refresh, logout } from '../controllers/authController';
import { protect, AuthenticatedRequest } from '../middleware/authMiddleware';

const router = Router();

router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);

// Profile query route to confirm current login details
router.get('/me', protect, (req: AuthenticatedRequest, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user?._id,
      username: req.user?.username,
      email: req.user?.email,
    },
  });
});

export default router;
