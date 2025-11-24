import { Router } from 'express';
import {
  getPoems,
  getPoemById,
  createPoem,
  updatePoem,
  deletePoem,
} from '../controllers/poems.controller';
import { authenticateToken, optionalAuth } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { createPoemSchema, updatePoemSchema } from '../utils/validators';

const router = Router();

// Public routes (with optional auth for stats)
router.get('/', optionalAuth, getPoems);
router.get('/:id', optionalAuth, getPoemById);

// Protected routes
router.post('/', authenticateToken, validate(createPoemSchema), createPoem);
router.put('/:id', authenticateToken, validate(updatePoemSchema), updatePoem);
router.delete('/:id', authenticateToken, deletePoem);

export default router;
