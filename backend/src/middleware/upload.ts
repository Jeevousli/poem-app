import multer from 'multer';
import { Request, Response, NextFunction } from 'express';

// Configure multer to store files in memory
const storage = multer.memoryStorage();

// File filter for images only
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, WEBP, and GIF images are allowed.'));
  }
};

// Configure multer
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  },
});

// Middleware for single file upload
export const uploadSingle = upload.single('file');


import { validateImageSignature } from '../utils/fileValidation';
import { MulterError } from 'multer';

// Middleware to validate file content (Magic Bytes)
export const validateFileContent = (req: Request, res: Response, next: NextFunction) => {
  if (!req.file) return next(); // No file uploaded, skip (or handle in controller if required)

  const isValid = validateImageSignature(req.file.buffer);

  if (!isValid) {
    // Determine generic error message to avoid leaking too much info
    return res.status(400).json({ error: 'Invalid file content. The file signature does not match an allowed image type.' });
  }

  next();
};

