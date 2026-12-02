import { Router } from 'express';
import { createMine, getMine, updateMine } from '../controllers/companyController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';
const router = Router();
router.use(protect, requireRole('employer'));
router.route('/mine').get(getMine).post(createMine).put(updateMine);
export default router;
