import { Router } from 'express';
import { getStats, listUsers, toggleUserActive, listJobs, deleteJob } from '../controllers/adminController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, requireRole('admin'));

router.get('/stats', getStats);
router.get('/users', listUsers);
router.patch('/users/:id/active', toggleUserActive);
router.get('/jobs', listJobs);
router.delete('/jobs/:id', deleteJob);

export default router;
