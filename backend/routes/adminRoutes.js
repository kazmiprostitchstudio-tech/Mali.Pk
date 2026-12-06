import { Router } from 'express';
import {
  getOverview,
  listApplications,
  listComplaints,
  listContactMessages,
  reviewApplication,
  updateComplaint
} from '../controllers/adminController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { allowRoles } from '../middlewares/roleMiddleware.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();
router.use(protect, allowRoles('admin'));
router.get('/overview', asyncHandler(getOverview));
router.get('/applications', asyncHandler(listApplications));
router.patch('/applications/:reference', asyncHandler(reviewApplication));
router.get('/complaints', asyncHandler(listComplaints));
router.patch('/complaints/:id', asyncHandler(updateComplaint));
router.get('/contact-messages', asyncHandler(listContactMessages));
export default router;
