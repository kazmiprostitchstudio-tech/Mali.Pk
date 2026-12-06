import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import {
  getMe,
  login,
  logout,
  refresh,
  register,
  requestPasswordReset,
  resetPassword,
  updateMe
} from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false });

router.post('/register', authLimiter, asyncHandler(register));
router.post('/login', authLimiter, asyncHandler(login));
router.post('/refresh', asyncHandler(refresh));
router.post('/logout', asyncHandler(logout));
router.post('/forgot-password', authLimiter, asyncHandler(requestPasswordReset));
router.post('/reset-password', authLimiter, asyncHandler(resetPassword));
router.get('/me', protect, asyncHandler(getMe));
router.patch('/me', protect, asyncHandler(updateMe));

export default router;
