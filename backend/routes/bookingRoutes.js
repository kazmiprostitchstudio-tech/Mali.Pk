import { Router } from 'express';
import { createBooking, listBookings, updateBooking } from '../controllers/serviceBookingController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { allowRoles } from '../middlewares/roleMiddleware.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();
router.use(protect);
router.get('/', asyncHandler(listBookings));
router.post('/', allowRoles('customer'), asyncHandler(createBooking));
router.patch('/:id', asyncHandler(updateBooking));
export default router;
