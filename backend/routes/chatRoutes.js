import { Router } from 'express';
import { listMessages, sendMessage } from '../controllers/chatController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();
router.use(protect);
router.get('/:peerId', asyncHandler(listMessages));
router.post('/:peerId', asyncHandler(sendMessage));
export default router;
