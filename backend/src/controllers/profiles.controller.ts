import { Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { Profile, ProfileWithStats } from '../types/database';
// Type definitions are automatically loaded from src/types/express.d.ts

export const getProfileByUsername = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username } = req.params;

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', username)
      .single();

    if (error || !profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }

    // Get stats
    const [poemsResult, followersResult, followingResult] = await Promise.all([
      supabase.from('poems').select('id', { count: 'exact', head: true }).eq('author_id', profile.id),
      supabase
        .from('follows')
        .select('id', { count: 'exact', head: true })
        .eq('following_id', profile.id),
      supabase
        .from('follows')
        .select('id', { count: 'exact', head: true })
        .eq('follower_id', profile.id),
    ]);

    // Check if current user is following
    let is_following = false;
    if (req.user && req.user.id !== profile.id) {
      const { data: follow } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', req.user.id)
        .eq('following_id', profile.id)
        .single();

      is_following = !!follow;
    }

    const profileWithStats: ProfileWithStats = {
      ...profile,
      poems_count: poemsResult.count || 0,
      followers_count: followersResult.count || 0,
      following_count: followingResult.count || 0,
      is_following,
    };

    res.json({ profile: profileWithStats });
  } catch (error) {
    console.error('Get profile by username error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMyProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', req.user.id)
      .single();

    if (error || !profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }

    // Get stats
    const [poemsResult, followersResult, followingResult] = await Promise.all([
      supabase.from('poems').select('id', { count: 'exact', head: true }).eq('author_id', profile.id),
      supabase
        .from('follows')
        .select('id', { count: 'exact', head: true })
        .eq('following_id', profile.id),
      supabase
        .from('follows')
        .select('id', { count: 'exact', head: true })
        .eq('follower_id', profile.id),
    ]);

    const profileWithStats: ProfileWithStats = {
      ...profile,
      poems_count: poemsResult.count || 0,
      followers_count: followersResult.count || 0,
      following_count: followingResult.count || 0,
    };

    res.json({ profile: profileWithStats });
  } catch (error) {
    console.error('Get my profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const { username, full_name, avatar_url, bio } = req.body;

    // Check if username is being changed and if it's already taken
    if (username && username !== req.user.profile?.username) {
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', username)
        .single();

      if (existingProfile) {
        res.status(400).json({ error: 'Username already taken' });
        return;
      }
    }

    const updateData: Partial<Profile> = {
      updated_at: new Date().toISOString(),
    };

    if (username !== undefined) updateData.username = username;
    if (full_name !== undefined) updateData.full_name = full_name;
    if (avatar_url !== undefined) updateData.avatar_url = avatar_url;
    if (bio !== undefined) updateData.bio = bio;

    const { data: profile, error } = await supabase
      .from('profiles')
      .update(updateData)
      .eq('id', req.user.id)
      .select()
      .single();

    if (error || !profile) {
      res.status(400).json({ error: error?.message || 'Failed to update profile' });
      return;
    }

    res.json({ profile });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
