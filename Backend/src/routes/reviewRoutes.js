import { Router } from 'express';
import { getProductReviews, createProductReview } from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/:productId', getProductReviews);
router.post('/:productId', protect, createProductReview);

export default router;
