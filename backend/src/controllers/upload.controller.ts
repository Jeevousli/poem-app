import { Request, Response } from 'express';
import { uploadAvatar, uploadCover } from '../config/storage';
import { supabase } from '../config/supabase';

export const uploadAvatarFile = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    // Validate file size
    if (req.file.size > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'File size exceeds 5MB limit' });
      return;
    }

    // Upload to Supabase Storage
    const publicUrl = await uploadAvatar(req.file, req.user.id);

    // Update profile with new avatar URL
    const { data: profile, error } = await supabase
      .from('profiles')
      .update({ avatar_url: publicUrl })
      .eq('id', req.user.id)
      .select()
      .single();

    if (error || !profile) {
      res.status(400).json({ error: error?.message || 'Failed to update profile' });
      return;
    }

    res.json({
      message: 'Avatar uploaded successfully',
      avatar_url: publicUrl,
      profile,
    });
  } catch (error) {
    console.error('Upload avatar error:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
};

export const uploadCoverFile = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const { poemId } = req.params;

    if (!poemId) {
      res.status(400).json({ error: 'Poem ID is required' });
      return;
    }

    // Validate file size
    if (req.file.size > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'File size exceeds 5MB limit' });
      return;
    }

    // Check if poem exists and belongs to user
    const { data: poem, error: poemError } = await supabase
      .from('poems')
      .select('author_id')
      .eq('id', poemId)
      .single();

    if (poemError || !poem) {
      res.status(404).json({ error: 'Poem not found' });
      return;
    }

    if (poem.author_id !== req.user.id) {
      res.status(403).json({ error: 'Not authorized to upload cover for this poem' });
      return;
    }

    // Upload to Supabase Storage
    const publicUrl = await uploadCover(req.file, poemId);

    // Update poem with new cover URL
    const { data: updatedPoem, error } = await supabase
      .from('poems')
      .update({ cover_url: publicUrl })
      .eq('id', poemId)
      .select()
      .single();

    if (error || !updatedPoem) {
      res.status(400).json({ error: error?.message || 'Failed to update poem' });
      return;
    }

    res.json({
      message: 'Cover uploaded successfully',
      cover_url: publicUrl,
      poem: updatedPoem,
    });
  } catch (error) {
    console.error('Upload cover error:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
};

