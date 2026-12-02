import { Router } from 'express';
import { getMyProfile } from '../controllers/candidateController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const router = Router();
router.get('/profile', protect, requireRole('candidate'), getMyProfile);
export default router;
