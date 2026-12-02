import { Router } from 'express';
import multer from 'multer';
import { getMyProfile, updateMyProfile, uploadResume } from '../controllers/candidateController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } });

const router = Router();
router.use(protect, requireRole('candidate'));
router.get('/profile', getMyProfile);
router.put('/profile', updateMyProfile);
router.post('/resume', upload.single('resume'), uploadResume);
export default router;
