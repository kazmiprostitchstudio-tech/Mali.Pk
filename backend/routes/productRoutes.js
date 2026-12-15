import { Router } from 'express';
import { allowRoles } from '../middlewares/roleMiddleware.js';
import { protect } from '../middlewares/authMiddleware.js';
import {
  createProduct,
  cloneMasterProduct,
  deleteProduct,
  getProduct,
  listProducts,
  listMyProducts,
  toggleWishlist,
  uploadProductImages,
  updateProduct,
  wishlist
} from '../controllers/productController.js';
import { asyncHandler } from '../utils/apiResponse.js';
import { productImageUploads } from '../middlewares/uploadMiddleware.js';

const router = Router();
router.get('/', asyncHandler(listProducts));
router.get('/mine', protect, allowRoles('nurseryvendor', 'admin'), asyncHandler(listMyProducts));
router.get('/wishlist', protect, asyncHandler(wishlist));
router.put('/:id/wishlist', protect, asyncHandler(toggleWishlist));
router.post('/images', protect, allowRoles('nurseryvendor', 'admin'), productImageUploads, asyncHandler(uploadProductImages));
router.post('/clone-master', protect, allowRoles('nurseryvendor', 'admin'), asyncHandler(cloneMasterProduct));
router.get('/:id', asyncHandler(getProduct));
router.post('/', protect, allowRoles('nurseryvendor', 'admin'), asyncHandler(createProduct));
router.patch('/:id', protect, allowRoles('nurseryvendor', 'admin'), asyncHandler(updateProduct));
router.delete('/:id', protect, allowRoles('nurseryvendor', 'admin'), asyncHandler(deleteProduct));
export default router;
