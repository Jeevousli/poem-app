import { Request, Response } from 'express';
import { supabase } from '../config/supabase';

export const search = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q, type = 'all', limit = 20, offset = 0 } = req.query;

    const searchQuery = (q as string)?.trim();
    if (!searchQuery) {
      res.status(400).json({ error: 'Search query is required' });
      return;
    }

    const results: {
      poems?: any[];
      users?: any[];
    } = {};

    // Search poems
    if (type === 'all' || type === 'poems') {
      const { data: poems, error: poemsError } = await supabase
        .from('poems')
        .select(`
          *,
          author:profiles!poems_author_id_fkey(*)
        `)
        .or(`title.ilike.%${searchQuery}%,content.ilike.%${searchQuery}%`)
        .eq('is_published', true)
        .order('created_at', { ascending: false })
        .range(Number(offset), Number(offset) + Number(limit) - 1);

      if (!poemsError) {
        results.poems = poems || [];
      }
    }

    // Search users
    if (type === 'all' || type === 'users') {
      const { data: users, error: usersError } = await supabase
        .from('profiles')
        .select('*')
        .or(`username.ilike.%${searchQuery}%,full_name.ilike.%${searchQuery}%`)
        .order('created_at', { ascending: false })
        .range(Number(offset), Number(offset) + Number(limit) - 1);

      if (!usersError) {
        results.users = users || [];
      }
    }

    res.json({
      query: searchQuery,
      type,
      results,
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
