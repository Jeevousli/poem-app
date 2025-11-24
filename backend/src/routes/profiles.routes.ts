import { Router } from 'express';
import {
  getProfileByUsername,
  getMyProfile,
  updateProfile,
} from '../controllers/profiles.controller';
import { authenticateToken, optionalAuth } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { updateProfileSchema } from '../utils/validators';

const router = Router();

// Public routes
router.get('/username/:username', optionalAuth, getProfileByUsername);

// Protected routes
router.get('/me', authenticateToken, getMyProfile);
router.put('/me', authenticateToken, validate(updateProfileSchema), updateProfile);

export default router;
