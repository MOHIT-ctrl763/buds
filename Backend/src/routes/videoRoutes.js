import { Router } from 'express';
import { getVideoClips } from '../controllers/videoController.js';

const router = Router();

router.get('/', getVideoClips);

export default router;
