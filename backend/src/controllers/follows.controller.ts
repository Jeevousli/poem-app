import { Request, Response } from 'express';
import { supabase } from '../config/supabase';

// Follow a user
export const followUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const followerId = req.user?.id;
    const followingId = req.params.id;

    if (!followerId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    if (followerId === followingId) {
      res.status(400).json({ error: 'Cannot follow yourself' });
      return;
    }

    // Check if already following
    const { data: existingFollow } = await supabase
      .from('follows')
      .select('*')
      .eq('follower_id', followerId)
      .eq('following_id', followingId)
      .single();

    if (existingFollow) {
      res.status(400).json({ error: 'Already following this user' });
      return;
    }

    const { error } = await supabase
      .from('follows')
      .insert({
        follower_id: followerId,
        following_id: followingId
      });

    if (error) throw error;

    res.status(201).json({ message: 'Successfully followed user', following: true });
  } catch (error) {
    console.error('Follow user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Unfollow a user
export const unfollowUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const followerId = req.user?.id;
    const followingId = req.params.id;

    if (!followerId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('follower_id', followerId)
      .eq('following_id', followingId);

    if (error) throw error;

    res.json({ message: 'Successfully unfollowed user', following: false });
  } catch (error) {
    console.error('Unfollow user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Check if current user is following target user
export const checkFollowStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const followerId = req.user?.id; // Optional auth
    const followingId = req.params.id;

    if (!followerId) {
      res.json({ isFollowing: false });
      return;
    }

    const { data, error } = await supabase
      .from('follows')
      .select('*')
      .eq('follower_id', followerId)
      .eq('following_id', followingId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    res.json({ isFollowing: !!data });
  } catch (error) {
    console.error('Check follow status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get followers of a user
export const getFollowers = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;
    const { limit = 50, offset = 0 } = req.query;

    const { data: follows, error } = await supabase
      .from('follows')
      .select(`
        follower:profiles!follows_follower_id_fkey(*)
      `)
      .eq('following_id', userId)
      .order('created_at', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (error) throw error;

    const followers = follows?.map((f: any) => f.follower) || [];

    res.json({ followers });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get users followed by a user
export const getFollowing = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;
    const { limit = 50, offset = 0 } = req.query;

    const { data: follows, error } = await supabase
      .from('follows')
      .select(`
        following:profiles!follows_following_id_fkey(*)
      `)
      .eq('follower_id', userId)
      .order('created_at', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (error) throw error;

    const following = follows?.map((f: any) => f.following) || [];

    res.json({ following });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
