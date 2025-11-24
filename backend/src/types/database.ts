// Type definitions for Supabase database schema

export interface Profile {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface Poem {
  id: string;
  author_id: string;
  title: string;
  content: string;
  cover_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface PoemLike {
  id: number;
  user_id: string;
  poem_id: string;
  created_at: string;
}

export interface PoemView {
  id: number;
  poem_id: string;
  viewer_id: string | null;
  created_at: string;
}

export interface PoemComment {
  id: string;
  poem_id: string;
  user_id: string;
  content: string;
  created_at: string;
}

export interface Follow {
  id: number;
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface AnalyticsDaily {
  id: number;
  poem_id: string;
  date: string;
  views: number;
  likes: number;
  comments: number;
}

// Extended types with relations
export interface PoemWithAuthor extends Poem {
  author: Profile;
  likes_count?: number;
  views_count?: number;
  comments_count?: number;
  is_liked?: boolean;
}

export interface PoemCommentWithUser extends PoemComment {
  user: Profile;
}

export interface ProfileWithStats extends Profile {
  poems_count?: number;
  followers_count?: number;
  following_count?: number;
  is_following?: boolean;
}
