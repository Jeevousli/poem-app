import { Router } from 'express';
import {
  likePoem,
  viewPoem,
  getComments,
  createComment,
  deleteComment,
} from '../controllers/interactions.controller';
import { authenticateToken, optionalAuth } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { createCommentSchema } from '../utils/validators';

const router = Router();

// View poem (optional auth)
router.post('/poems/:id/view', optionalAuth, viewPoem);

// Like poem (requires auth)
router.post('/poems/:id/like', authenticateToken, likePoem);

// Comments (get is public, create/delete require auth)
router.get('/poems/:id/comments', getComments);
router.post('/poems/:id/comments', authenticateToken, validate(createCommentSchema), createComment);
router.delete('/comments/:id', authenticateToken, deleteComment);

export default router;
