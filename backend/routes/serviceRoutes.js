import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import {
  getApplicationStatus,
  listProviders,
  submitContactMessage,
  submitProviderApplication
} from '../controllers/serviceController.js';
import { providerUploads } from '../middlewares/uploadMiddleware.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();
const publicFormLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false });
router.get('/providers', asyncHandler(listProviders));
router.post('/applications', publicFormLimiter, providerUploads, asyncHandler(submitProviderApplication));
router.get('/applications/:reference', asyncHandler(getApplicationStatus));
router.post('/contact', publicFormLimiter, asyncHandler(submitContactMessage));
export default router;
