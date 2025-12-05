import { API_URL, fetchWithAuth, handleResponse } from '../config/api';
import type {
  AuthResponse,
  PoemWithAuthor,
  Profile,
  ProfileWithStats,
  PoemCommentWithUser,
  SearchResults,
  AnalyticsData,
} from '../types';

// Auth API
export const authAPI = {
  register: async (data: {
    email: string;
    password: string;
    username: string;
    full_name?: string;
  }): Promise<AuthResponse> => {
    const response = await fetchWithAuth(`${API_URL}/auth/register`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return handleResponse<AuthResponse>(response);
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await fetchWithAuth(`${API_URL}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return handleResponse<AuthResponse>(response);
  },

  logout: async (): Promise<void> => {
    await fetchWithAuth(`${API_URL}/auth/logout`, {
      method: 'POST',
    });
  },

  getCurrentUser: async (): Promise<{ user: { id: string; email?: string; profile?: Profile } }> => {
    const response = await fetchWithAuth(`${API_URL}/auth/me`);
    return handleResponse(response);
  },

  forgotPassword: async (email: string): Promise<{ message: string }> => {
    const response = await fetchWithAuth(`${API_URL}/auth/forgot-password`, {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    return handleResponse(response);
  },

  resetPassword: async (access_token: string, new_password: string): Promise<{ message: string }> => {
    const response = await fetchWithAuth(`${API_URL}/auth/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ access_token, new_password }),
    });
    return handleResponse(response);
  },
};

// Poems API
export const poemsAPI = {
  getAll: async (params?: {
    limit?: number;
    offset?: number;
    author_id?: string;
    is_published?: boolean;
    order_by?: string;
    order?: string;
  }): Promise<{ poems: PoemWithAuthor[] }> => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, String(value));
        }
      });
    }
    const url = `${API_URL}/poems${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await fetchWithAuth(url);
    return handleResponse(response);
  },

  getById: async (id: string): Promise<{ poem: PoemWithAuthor }> => {
    const response = await fetchWithAuth(`${API_URL}/poems/${id}`);
    return handleResponse(response);
  },

  create: async (data: {
    title: string;
    content: string;
    cover_url?: string | null;
    is_published?: boolean;
  }): Promise<{ poem: PoemWithAuthor }> => {
    const response = await fetchWithAuth(`${API_URL}/poems`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  update: async (id: string, data: {
    title?: string;
    content?: string;
    cover_url?: string | null;
    is_published?: boolean;
  }): Promise<{ poem: PoemWithAuthor }> => {
    const response = await fetchWithAuth(`${API_URL}/poems/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  delete: async (id: string): Promise<{ message: string }> => {
    const response = await fetchWithAuth(`${API_URL}/poems/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(response);
  },
};

// Profiles API
export const profilesAPI = {
  getByUsername: async (username: string): Promise<{ profile: ProfileWithStats }> => {
    const response = await fetchWithAuth(`${API_URL}/profiles/username/${username}`);
    return handleResponse(response);
  },

  getMyProfile: async (): Promise<{ profile: ProfileWithStats }> => {
    const response = await fetchWithAuth(`${API_URL}/profiles/me`);
    return handleResponse(response);
  },

  update: async (data: {
    username?: string;
    full_name?: string | null;
    avatar_url?: string | null;
    bio?: string | null;
  }): Promise<{ profile: Profile }> => {
    const response = await fetchWithAuth(`${API_URL}/profiles/me`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },
};

// Interactions API
export const interactionsAPI = {
  likePoem: async (poemId: string): Promise<{ message: string; liked: boolean }> => {
    const response = await fetchWithAuth(`${API_URL}/interactions/poems/${poemId}/like`, {
      method: 'POST',
    });
    return handleResponse(response);
  },

  viewPoem: async (poemId: string): Promise<{ message: string }> => {
    const response = await fetchWithAuth(`${API_URL}/interactions/poems/${poemId}/view`, {
      method: 'POST',
    });
    return handleResponse(response);
  },

  getComments: async (poemId: string, params?: {
    limit?: number;
    offset?: number;
  }): Promise<{ comments: PoemCommentWithUser[] }> => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, String(value));
        }
      });
    }
    const url = `${API_URL}/interactions/poems/${poemId}/comments${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await fetchWithAuth(url);
    return handleResponse(response);
  },

  createComment: async (poemId: string, content: string): Promise<{ comment: PoemCommentWithUser }> => {
    const response = await fetchWithAuth(`${API_URL}/interactions/poems/${poemId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
    return handleResponse(response);
  },

  deleteComment: async (commentId: string): Promise<{ message: string }> => {
    const response = await fetchWithAuth(`${API_URL}/interactions/comments/${commentId}`, {
      method: 'DELETE',
    });
    return handleResponse(response);
  },
};

// Follows API
export const followsAPI = {
  follow: async (userId: string): Promise<{ message: string; following: boolean }> => {
    const response = await fetchWithAuth(`${API_URL}/follows/${userId}`, {
      method: 'POST',
    });
    return handleResponse(response);
  },

  unfollow: async (userId: string): Promise<{ message: string; following: boolean }> => {
    const response = await fetchWithAuth(`${API_URL}/follows/${userId}`, {
      method: 'DELETE',
    });
    return handleResponse(response);
  },

  checkStatus: async (userId: string): Promise<{ isFollowing: boolean }> => {
    const response = await fetchWithAuth(`${API_URL}/follows/check/${userId}`);
    return handleResponse(response);
  },

  getFollowers: async (userId: string, params?: {
    limit?: number;
    offset?: number;
  }): Promise<{ followers: Profile[] }> => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, String(value));
        }
      });
    }
    const url = `${API_URL}/follows/${userId}/followers${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await fetchWithAuth(url);
    return handleResponse(response);
  },

  getFollowing: async (userId: string, params?: {
    limit?: number;
    offset?: number;
  }): Promise<{ following: Profile[] }> => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, String(value));
        }
      });
    }
    const url = `${API_URL}/follows/${userId}/following${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await fetchWithAuth(url);
    return handleResponse(response);
  },
};

// Search API
export const searchAPI = {
  search: async (query: string, type: 'all' | 'poems' | 'users' = 'all', params?: {
    limit?: number;
    offset?: number;
  }): Promise<SearchResults> => {
    const queryParams = new URLSearchParams({ q: query, type });
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, String(value));
        }
      });
    }
    const response = await fetchWithAuth(`${API_URL}/search?${queryParams.toString()}`);
    return handleResponse(response);
  },
};

// Analytics API
export const analyticsAPI = {
  getPoemAnalytics: async (poemId: string, days: number = 30): Promise<AnalyticsData> => {
    const response = await fetchWithAuth(`${API_URL}/analytics/poems/${poemId}?days=${days}`);
    return handleResponse(response);
  },
};

