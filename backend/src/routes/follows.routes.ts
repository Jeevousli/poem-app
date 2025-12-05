import { Router } from 'express';
import {
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  checkFollowStatus,
} from '../controllers/follows.controller';
import { authenticateToken, optionalAuth } from '../middleware/auth';

const router = Router();

// Follow/Unfollow (requires auth)
router.post('/:id', authenticateToken, followUser);
router.delete('/:id', authenticateToken, unfollowUser);

// Get followers/following (public)
router.get('/:id/followers', optionalAuth, getFollowers);
router.get('/:id/following', optionalAuth, getFollowing);
router.get('/check/:id', optionalAuth, checkFollowStatus);

export default router;
