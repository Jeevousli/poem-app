import { Request, Response } from 'express';
import { supabase } from '../config/supabase';
// Type definitions are automatically loaded from src/types/express.d.ts

export const followUser = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const { id: following_id } = req.params;

    // Check if trying to follow self
    if (req.user.id === following_id) {
      res.status(400).json({ error: 'Cannot follow yourself' });
      return;
    }

    // Check if user exists
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', following_id)
      .single();

    if (profileError || !profile) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Check if already following
    const { data: existingFollow } = await supabase
      .from('follows')
      .select('id')
      .eq('follower_id', req.user.id)
      .eq('following_id', following_id)
      .single();

    if (existingFollow) {
      // Unfollow
      const { error } = await supabase
        .from('follows')
        .delete()
        .eq('follower_id', req.user.id)
        .eq('following_id', following_id);

      if (error) {
        res.status(400).json({ error: error.message });
        return;
      }

      res.json({ message: 'User unfollowed', following: false });
      return;
    }

    // Follow
    const { data: follow, error } = await supabase
      .from('follows')
      .insert({
        follower_id: req.user.id,
        following_id,
      })
      .select()
      .single();

    if (error || !follow) {
      res.status(400).json({ error: error?.message || 'Failed to follow user' });
      return;
    }

    res.json({ message: 'User followed', following: true, follow });
  } catch (error) {
    console.error('Follow user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getFollowers = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id: user_id } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    // Check if user exists
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', user_id)
      .single();

    if (profileError || !profile) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const { data: follows, error } = await supabase
      .from('follows')
      .select(`
        follower:profiles!follows_follower_id_fkey(*)
      `)
      .eq('following_id', user_id)
      .order('created_at', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    const followers = follows?.map((f: any) => f.follower) || [];

    res.json({ followers });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getFollowing = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id: user_id } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    // Check if user exists
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', user_id)
      .single();

    if (profileError || !profile) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const { data: follows, error } = await supabase
      .from('follows')
      .select(`
        following:profiles!follows_following_id_fkey(*)
      `)
      .eq('follower_id', user_id)
      .order('created_at', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    const following = follows?.map((f: any) => f.following) || [];

    res.json({ following });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
