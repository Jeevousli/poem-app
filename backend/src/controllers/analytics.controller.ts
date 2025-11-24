import { Request, Response } from 'express';
import { supabase } from '../config/supabase';
// Type definitions are automatically loaded from src/types/express.d.ts

export const getPoemAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const { id: poem_id } = req.params;
    const { days = 30 } = req.query;

    // Check if poem exists and belongs to user
    const { data: poem, error: poemError } = await supabase
      .from('poems')
      .select('id, author_id')
      .eq('id', poem_id)
      .single();

    if (poemError || !poem) {
      res.status(404).json({ error: 'Poem not found' });
      return;
    }

    if (poem.author_id !== req.user.id) {
      res.status(403).json({ error: 'Not authorized to view analytics for this poem' });
      return;
    }

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - Number(days));

    // Get daily analytics
    const { data: dailyAnalytics, error: analyticsError } = await supabase
      .from('analytics_daily')
      .select('*')
      .eq('poem_id', poem_id)
      .gte('date', startDate.toISOString().split('T')[0])
      .lte('date', endDate.toISOString().split('T')[0])
      .order('date', { ascending: true });

    if (analyticsError) {
      res.status(400).json({ error: analyticsError.message });
      return;
    }

    // Get total counts
    const [{ count: totalViews }, { count: totalLikes }, { count: totalComments }] = await Promise.all([
      supabase.from('poem_views').select('id', { count: 'exact', head: true }).eq('poem_id', poem_id),
      supabase.from('poem_likes').select('id', { count: 'exact', head: true }).eq('poem_id', poem_id),
      supabase.from('poem_comments').select('id', { count: 'exact', head: true }).eq('poem_id', poem_id),
    ]);

    res.json({
      poem_id,
      period: {
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        days: Number(days),
      },
      totals: {
        views: totalViews || 0,
        likes: totalLikes || 0,
        comments: totalComments || 0,
      },
      daily: dailyAnalytics || [],
    });
  } catch (error) {
    console.error('Get poem analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Optional: Endpoint to update daily analytics (can be called by a cron job)
export const updateDailyAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    // This endpoint should be protected and only called by cron/scheduled job
    // For now, we'll make it require admin authentication or a secret key

    const { date } = req.body;
    const targetDate = date || new Date().toISOString().split('T')[0];

    // Get all poems
    const { data: poems } = await supabase.from('poems').select('id');

    if (!poems) {
      res.json({ message: 'No poems to process' });
      return;
    }

    const updates = [];

    for (const poem of poems) {
      // Get counts for the date
      const startOfDay = new Date(targetDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(targetDate);
      endOfDay.setHours(23, 59, 59, 999);

      const [viewsResult, likesResult, commentsResult] = await Promise.all([
        supabase
          .from('poem_views')
          .select('id', { count: 'exact', head: true })
          .eq('poem_id', poem.id)
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString()),
        supabase
          .from('poem_likes')
          .select('id', { count: 'exact', head: true })
          .eq('poem_id', poem.id)
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString()),
        supabase
          .from('poem_comments')
          .select('id', { count: 'exact', head: true })
          .eq('poem_id', poem.id)
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString()),
      ]);

      const views = viewsResult.count || 0;
      const likes = likesResult.count || 0;
      const comments = commentsResult.count || 0;

      // Upsert analytics_daily
      const { error } = await supabase.from('analytics_daily').upsert(
        {
          poem_id: poem.id,
          date: targetDate,
          views,
          likes,
          comments,
        },
        {
          onConflict: 'poem_id,date',
        }
      );

      if (!error) {
        updates.push({ poem_id: poem.id, date: targetDate });
      }
    }

    res.json({
      message: 'Analytics updated',
      date: targetDate,
      poems_processed: updates.length,
    });
  } catch (error) {
    console.error('Update daily analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
