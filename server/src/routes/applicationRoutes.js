import { Router } from 'express';
import { applyToJob, listMyApplications, updateApplicationStatus } from '../controllers/applicationController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const router = Router();
router.get('/mine', protect, requireRole('candidate'), listMyApplications);
router.patch('/:id/status', protect, requireRole('employer'), updateApplicationStatus);
export default router;
