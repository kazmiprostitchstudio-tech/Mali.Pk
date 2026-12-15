import { Router } from 'express';
import { listPublicProviders } from '../controllers/publicProviderController.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();

router.get('/', asyncHandler(listPublicProviders));
router.get('/providers', asyncHandler(listPublicProviders));

export default router;
