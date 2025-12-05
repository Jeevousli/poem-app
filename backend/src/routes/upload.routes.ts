import { Router } from 'express';
import { uploadAvatarFile, uploadCoverFile } from '../controllers/upload.controller';
import { authenticateToken } from '../middleware/auth';
import { uploadSingle, validateFileContent } from '../middleware/upload';

const router = Router();

// Upload avatar (requires auth, single file)
router.post('/avatar', authenticateToken, uploadSingle, validateFileContent, uploadAvatarFile);

// Upload cover for poem (requires auth, single file, poemId in params)
router.post('/cover/:poemId', authenticateToken, uploadSingle, validateFileContent, uploadCoverFile);

export default router;

