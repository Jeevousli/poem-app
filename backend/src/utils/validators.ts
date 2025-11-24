import { z } from 'zod';

// Auth validators
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  username: z.string().min(3, 'Username must be at least 3 characters').max(30),
  full_name: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// Profile validators
export const updateProfileSchema = z.object({
  username: z.string().min(3).max(30).optional(),
  full_name: z.string().optional().nullable(),
  avatar_url: z.string().url().optional().nullable(),
  bio: z.string().max(500).optional().nullable(),
});

// Poem validators
export const createPoemSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  content: z.string().min(1, 'Content is required'),
  cover_url: z.string().url().optional().nullable(),
  is_published: z.boolean().optional().default(false),
});

export const updatePoemSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
  cover_url: z.string().url().optional().nullable(),
  is_published: z.boolean().optional(),
});

// Comment validators
export const createCommentSchema = z.object({
  content: z.string().min(1, 'Comment content is required').max(1000),
});

// Search validators
export const searchQuerySchema = z.object({
  q: z.string().min(1, 'Search query is required'),
  type: z.enum(['poems', 'users', 'all']).optional().default('all'),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  offset: z.coerce.number().int().min(0).optional().default(0),
});
