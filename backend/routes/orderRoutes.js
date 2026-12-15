import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { listOrders, createGuestOrder, createOrder, updateOrderStatus } from '../controllers/orderController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { allowRoles } from '../middlewares/roleMiddleware.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();
const guestOrderLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false });
router.post('/guest', guestOrderLimiter, asyncHandler(createGuestOrder));
router.use(protect);
router.get('/', asyncHandler(listOrders));
router.post('/', allowRoles('customer'), asyncHandler(createOrder));
router.patch('/:id/status', allowRoles('nurseryvendor', 'admin'), asyncHandler(updateOrderStatus));
export default router;
