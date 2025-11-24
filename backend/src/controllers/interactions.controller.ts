import { Request, Response } from 'express';
import { supabase } from '../config/supabase';
// Type definitions are automatically loaded from src/types/express.d.ts

export const likePoem = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const { id: poem_id } = req.params;

    // Check if poem exists
    const { data: poem, error: poemError } = await supabase
      .from('poems')
      .select('id')
      .eq('id', poem_id)
      .single();

    if (poemError || !poem) {
      res.status(404).json({ error: 'Poem not found' });
      return;
    }

    // Check if already liked
    const { data: existingLike } = await supabase
      .from('poem_likes')
      .select('id')
      .eq('poem_id', poem_id)
      .eq('user_id', req.user.id)
      .single();

    if (existingLike) {
      // Unlike
      const { error } = await supabase
        .from('poem_likes')
        .delete()
        .eq('poem_id', poem_id)
        .eq('user_id', req.user.id);

      if (error) {
        res.status(400).json({ error: error.message });
        return;
      }

      res.json({ message: 'Poem unliked', liked: false });
      return;
    }

    // Like
    const { data: like, error } = await supabase
      .from('poem_likes')
      .insert({
        poem_id,
        user_id: req.user.id,
      })
      .select()
      .single();

    if (error || !like) {
      res.status(400).json({ error: error?.message || 'Failed to like poem' });
      return;
    }

    res.json({ message: 'Poem liked', liked: true, like });
  } catch (error) {
    console.error('Like poem error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const viewPoem = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id: poem_id } = req.params;

    // Check if poem exists
    const { data: poem, error: poemError } = await supabase
      .from('poems')
      .select('id, is_published, author_id')
      .eq('id', poem_id)
      .single();

    if (poemError || !poem) {
      res.status(404).json({ error: 'Poem not found' });
      return;
    }

    // Check if published or own poem
    if (!poem.is_published && poem.author_id !== req.user?.id) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    // Record view
    const viewer_id = req.user?.id || null;

    // Optional: Prevent duplicate views from same user in short time window
    // For now, we'll record all views

    const { data: view, error } = await supabase
      .from('poem_views')
      .insert({
        poem_id,
        viewer_id,
      })
      .select()
      .single();

    if (error && !error.message.includes('duplicate')) {
      res.status(400).json({ error: error.message });
      return;
    }

    res.json({ message: 'View recorded', view: view || { poem_id, viewer_id } });
  } catch (error) {
    console.error('View poem error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getComments = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id: poem_id } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    // Check if poem exists
    const { data: poem, error: poemError } = await supabase
      .from('poems')
      .select('id')
      .eq('id', poem_id)
      .single();

    if (poemError || !poem) {
      res.status(404).json({ error: 'Poem not found' });
      return;
    }

    const { data: comments, error } = await supabase
      .from('poem_comments')
      .select(`
        *,
        user:profiles!poem_comments_user_id_fkey(*)
      `)
      .eq('poem_id', poem_id)
      .order('created_at', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    res.json({ comments: comments || [] });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createComment = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const { id: poem_id } = req.params;
    const { content } = req.body;

    // Check if poem exists
    const { data: poem, error: poemError } = await supabase
      .from('poems')
      .select('id')
      .eq('id', poem_id)
      .single();

    if (poemError || !poem) {
      res.status(404).json({ error: 'Poem not found' });
      return;
    }

    const { data: comment, error } = await supabase
      .from('poem_comments')
      .insert({
        poem_id,
        user_id: req.user.id,
        content,
      })
      .select(`
        *,
        user:profiles!poem_comments_user_id_fkey(*)
      `)
      .single();

    if (error || !comment) {
      res.status(400).json({ error: error?.message || 'Failed to create comment' });
      return;
    }

    res.status(201).json({ comment });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteComment = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const { id: comment_id } = req.params;

    // Check if comment exists and belongs to user
    const { data: comment, error: checkError } = await supabase
      .from('poem_comments')
      .select('user_id')
      .eq('id', comment_id)
      .single();

    if (checkError || !comment) {
      res.status(404).json({ error: 'Comment not found' });
      return;
    }

    if (comment.user_id !== req.user.id) {
      res.status(403).json({ error: 'Not authorized to delete this comment' });
      return;
    }

    const { error } = await supabase.from('poem_comments').delete().eq('id', comment_id);

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
