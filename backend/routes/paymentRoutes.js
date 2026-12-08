import { Router } from 'express';
import {
  getPaymentStatus,
  handleSafepayWebhook,
  listPaymentMethods,
  startSafepayCheckout,
  submitPaymentReference
} from '../controllers/paymentController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { allowRoles } from '../middlewares/roleMiddleware.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();
router.get('/methods', asyncHandler(listPaymentMethods));
router.post('/safepay/webhook', asyncHandler(handleSafepayWebhook));
router.get('/:orderId/status', protect, allowRoles('customer'), asyncHandler(getPaymentStatus));
router.post('/:orderId/checkout', protect, allowRoles('customer'), asyncHandler(startSafepayCheckout));
router.post('/:orderId/reference', protect, allowRoles('customer'), asyncHandler(submitPaymentReference));
export default router;
