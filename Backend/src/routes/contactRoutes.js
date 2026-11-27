import { Router } from 'express';
import { createInquiry, getInquiries } from '../controllers/contactController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.post('/', createInquiry);
router.get('/', protect, adminOnly, getInquiries);

export default router;
