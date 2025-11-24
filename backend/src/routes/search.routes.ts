import { Router } from 'express';
import { search } from '../controllers/search.controller';
import { validate } from '../middleware/validation';
import { searchQuerySchema } from '../utils/validators';

const router = Router();

router.get('/', validate(searchQuerySchema), search);

export default router;
