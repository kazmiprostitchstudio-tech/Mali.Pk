import { Router } from 'express';
import { addComment, createPost, listPosts, toggleLike } from '../controllers/postController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { postUploads } from '../middlewares/uploadMiddleware.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();
router.get('/', asyncHandler(listPosts));
router.post('/', protect, postUploads, asyncHandler(createPost));
router.put('/:id/like', protect, asyncHandler(toggleLike));
router.post('/:id/comments', protect, asyncHandler(addComment));
export default router;
