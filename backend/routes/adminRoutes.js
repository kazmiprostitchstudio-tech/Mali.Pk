import { Router } from 'express';
import {
  getOverview,
  listUsers,
  updateUserStatus,
  listPayments,
  reviewPayment,
  listProducts,
  updateProductStatus,
  listApplications,
  listComplaints,
  listContactMessages,
  updateContactMessage,
  reviewApplication,
  updateComplaint
} from '../controllers/adminController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { allowRoles } from '../middlewares/roleMiddleware.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();
router.use(protect, allowRoles('admin'));
router.get('/overview', asyncHandler(getOverview));
router.get('/users', asyncHandler(listUsers));
router.patch('/users/:id/status', asyncHandler(updateUserStatus));
router.get('/payments', asyncHandler(listPayments));
router.patch('/payments/:id/status', asyncHandler(reviewPayment));
router.get('/products', asyncHandler(listProducts));
router.patch('/products/:id/status', asyncHandler(updateProductStatus));
router.get('/applications', asyncHandler(listApplications));
router.patch('/applications/:reference', asyncHandler(reviewApplication));
router.get('/complaints', asyncHandler(listComplaints));
router.patch('/complaints/:id', asyncHandler(updateComplaint));
router.get('/contact-messages', asyncHandler(listContactMessages));
router.patch('/contact-messages/:id', asyncHandler(updateContactMessage));
export default router;
