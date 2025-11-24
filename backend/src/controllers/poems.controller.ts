import { Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { Poem, PoemWithAuthor } from '../types/database';
// Type definitions are automatically loaded from src/types/express.d.ts

export const getPoems = async (req: Request, res: Response): Promise<void> => {
  try {
    const { limit = 20, offset = 0, author_id, is_published, order_by = 'created_at', order = 'desc' } = req.query;

    let query = supabase
      .from('poems')
      .select(`
        *,
        author:profiles!poems_author_id_fkey(*)
      `)
      .range(Number(offset), Number(offset) + Number(limit) - 1)
      .order(order_by as string, { ascending: order === 'asc' });

    // Apply filters
    if (author_id) {
      query = query.eq('author_id', author_id as string);
    }

    if (is_published !== undefined) {
      query = query.eq('is_published', is_published === 'true');
    } else {
      // Default: only show published poems if:
      // 1. No author_id filter (explore page)
      // 2. author_id is not the current user's profile
      const isOwnProfile = author_id && req.user?.profile?.id && author_id === req.user.profile.id;
      if (!isOwnProfile) {
        query = query.eq('is_published', true);
      }
      // If isOwnProfile, show all poems (published + draft)
    }

    const { data: poems, error } = await query;

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    // Get counts for each poem if user is authenticated
    if (req.user && poems) {
      const poemIds = poems.map((p: Poem) => p.id);

      // Get likes count
      const { data: likesData } = await supabase
        .from('poem_likes')
        .select('poem_id')
        .in('poem_id', poemIds);

      // Get views count
      const { data: viewsData } = await supabase
        .from('poem_views')
        .select('poem_id')
        .in('poem_id', poemIds);

      // Get comments count
      const { data: commentsData } = await supabase
        .from('poem_comments')
        .select('poem_id')
        .in('poem_id', poemIds);

      // Get user's likes
      const { data: userLikes } = await supabase
        .from('poem_likes')
        .select('poem_id')
        .eq('user_id', req.user.id)
        .in('poem_id', poemIds);

      const likedPoemIds = new Set(userLikes?.map((l) => l.poem_id) || []);

      // Aggregate counts
      const likesMap = new Map<string, number>();
      const viewsMap = new Map<string, number>();
      const commentsMap = new Map<string, number>();

      likesData?.forEach((like) => {
        likesMap.set(like.poem_id, (likesMap.get(like.poem_id) || 0) + 1);
      });

      viewsData?.forEach((view) => {
        viewsMap.set(view.poem_id, (viewsMap.get(view.poem_id) || 0) + 1);
      });

      commentsData?.forEach((comment) => {
        commentsMap.set(comment.poem_id, (commentsMap.get(comment.poem_id) || 0) + 1);
      });

      // Add counts to poems
      const poemsWithStats = poems.map((poem: PoemWithAuthor) => ({
        ...poem,
        likes_count: likesMap.get(poem.id) || 0,
        views_count: viewsMap.get(poem.id) || 0,
        comments_count: commentsMap.get(poem.id) || 0,
        is_liked: likedPoemIds.has(poem.id),
      }));

      res.json({ poems: poemsWithStats });
      return;
    }

    res.json({ poems: poems || [] });
  } catch (error) {
    console.error('Get poems error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getPoemById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const { data: poem, error } = await supabase
      .from('poems')
      .select(`
        *,
        author:profiles!poems_author_id_fkey(*)
      `)
      .eq('id', id)
      .single();

    if (error || !poem) {
      res.status(404).json({ error: 'Poem not found' });
      return;
    }

    // Check if user can view (published or own)
    if (!poem.is_published && poem.author_id !== req.user?.id) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    // Get counts
    const [{ data: likes }, { data: views }, { data: comments }] = await Promise.all([
      supabase.from('poem_likes').select('id').eq('poem_id', id),
      supabase.from('poem_views').select('id').eq('poem_id', id),
      supabase.from('poem_comments').select('id').eq('poem_id', id),
    ]);

    // Check if user liked
    let is_liked = false;
    if (req.user) {
      const { data: like } = await supabase
        .from('poem_likes')
        .select('id')
        .eq('poem_id', id)
        .eq('user_id', req.user.id)
        .single();

      is_liked = !!like;
    }

    res.json({
      poem: {
        ...poem,
        likes_count: likes?.length || 0,
        views_count: views?.length || 0,
        comments_count: comments?.length || 0,
        is_liked,
      },
    });
  } catch (error) {
    console.error('Get poem by id error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createPoem = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const { title, content, cover_url, is_published } = req.body;

    const { data: poem, error } = await supabase
      .from('poems')
      .insert({
        author_id: req.user.id,
        title,
        content,
        cover_url: cover_url || null,
        is_published: is_published || false,
      })
      .select(`
        *,
        author:profiles!poems_author_id_fkey(*)
      `)
      .single();

    if (error || !poem) {
      res.status(400).json({ error: error?.message || 'Failed to create poem' });
      return;
    }

    res.status(201).json({ poem });
  } catch (error) {
    console.error('Create poem error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updatePoem = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const { id } = req.params;
    const { title, content, cover_url, is_published } = req.body;

    // Check if poem exists and belongs to user
    const { data: existingPoem, error: checkError } = await supabase
      .from('poems')
      .select('author_id')
      .eq('id', id)
      .single();

    if (checkError || !existingPoem) {
      res.status(404).json({ error: 'Poem not found' });
      return;
    }

    if (existingPoem.author_id !== req.user.id) {
      res.status(403).json({ error: 'Not authorized to update this poem' });
      return;
    }

    // Update poem
    const updateData: Partial<Poem> = {
      updated_at: new Date().toISOString(),
    };

    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (cover_url !== undefined) updateData.cover_url = cover_url;
    if (is_published !== undefined) updateData.is_published = is_published;

    const { data: poem, error } = await supabase
      .from('poems')
      .update(updateData)
      .eq('id', id)
      .select(`
        *,
        author:profiles!poems_author_id_fkey(*)
      `)
      .single();

    if (error || !poem) {
      res.status(400).json({ error: error?.message || 'Failed to update poem' });
      return;
    }

    res.json({ poem });
  } catch (error) {
    console.error('Update poem error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deletePoem = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const { id } = req.params;

    // Check if poem exists and belongs to user
    const { data: existingPoem, error: checkError } = await supabase
      .from('poems')
      .select('author_id')
      .eq('id', id)
      .single();

    if (checkError || !existingPoem) {
      res.status(404).json({ error: 'Poem not found' });
      return;
    }

    if (existingPoem.author_id !== req.user.id) {
      res.status(403).json({ error: 'Not authorized to delete this poem' });
      return;
    }

    // Delete poem (cascade will handle related records if foreign key is set)
    const { error } = await supabase.from('poems').delete().eq('id', id);

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    res.json({ message: 'Poem deleted successfully' });
  } catch (error) {
    console.error('Delete poem error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
