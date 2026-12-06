import { Router } from 'express';
import { createComplaint, listComplaints, listNotifications, markNotificationRead } from '../controllers/notificationController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();
router.use(protect);
router.get('/', asyncHandler(listNotifications));
router.patch('/:id/read', asyncHandler(markNotificationRead));
router.get('/complaints', asyncHandler(listComplaints));
router.post('/complaints', asyncHandler(createComplaint));
export default router;
