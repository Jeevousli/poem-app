import { Router } from 'express';
import {
  getPoemAnalytics,
  updateDailyAnalytics,
} from '../controllers/analytics.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Get analytics for a poem (requires auth and ownership)
router.get('/poems/:id', authenticateToken, getPoemAnalytics);

// Update daily analytics (for cron job - should be protected with secret key in production)
router.post('/update-daily', updateDailyAnalytics);

export default router;
