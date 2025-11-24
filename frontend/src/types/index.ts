// Types untuk aplikasi puisi

export interface User {
  id: string;
  email?: string;
  profile?: Profile;
}

export interface Profile {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProfileWithStats extends Profile {
  poems_count?: number;
  followers_count?: number;
  following_count?: number;
  is_following?: boolean;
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

export interface PoemWithAuthor extends Poem {
  author: Profile;
  likes_count?: number;
  views_count?: number;
  comments_count?: number;
  is_liked?: boolean;
}

export interface PoemComment {
  id: string;
  poem_id: string;
  user_id: string;
  content: string;
  created_at: string;
}

export interface PoemCommentWithUser extends PoemComment {
  user: Profile;
}

export interface AuthResponse {
  message: string;
  session: {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    user: {
      id: string;
      email: string;
    };
  };
  user: User;
}

export interface SearchResults {
  query: string;
  type: string;
  results: {
    poems?: PoemWithAuthor[];
    users?: Profile[];
  };
}

export interface AnalyticsData {
  poem_id: string;
  period: {
    start_date: string;
    end_date: string;
    days: number;
  };
  totals: {
    views: number;
    likes: number;
    comments: number;
  };
  daily: Array<{
    id: number;
    poem_id: string;
    date: string;
    views: number;
    likes: number;
    comments: number;
  }>;
}

