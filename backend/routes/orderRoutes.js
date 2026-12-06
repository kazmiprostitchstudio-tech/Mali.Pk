import { Router } from 'express';
import { listOrders, createOrder, updateOrderStatus } from '../controllers/orderController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { allowRoles } from '../middlewares/roleMiddleware.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();
router.use(protect);
router.get('/', asyncHandler(listOrders));
router.post('/', allowRoles('customer'), asyncHandler(createOrder));
router.patch('/:id/status', allowRoles('nurseryvendor', 'admin'), asyncHandler(updateOrderStatus));
export default router;
