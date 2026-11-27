import { Router } from 'express';
import { validatePromoCode } from '../controllers/promoController.js';

const router = Router();

router.post('/validate', validatePromoCode);

export default router;
