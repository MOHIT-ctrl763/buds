import { Router } from 'express';
import { sendOtp, issueOtpForRelay, verifyOtp } from '../controllers/otpController.js';

const router = Router();

router.post('/send', sendOtp);
router.post('/issue', issueOtpForRelay);
router.post('/verify', verifyOtp);

export default router;
