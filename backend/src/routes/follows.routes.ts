import { Router } from 'express';
import {
  followUser,
  getFollowers,
  getFollowing,
} from '../controllers/follows.controller';
import { authenticateToken, optionalAuth } from '../middleware/auth';

const router = Router();

// Follow/Unfollow (requires auth)
router.post('/:id', authenticateToken, followUser);

// Get followers/following (public)
router.get('/:id/followers', optionalAuth, getFollowers);
router.get('/:id/following', optionalAuth, getFollowing);

export default router;
