import { API_URL, fetchWithAuth, handleResponse } from '../config/api';

export const uploadAPI = {
  uploadAvatar: async (file: File): Promise<{ avatar_url: string; profile: any }> => {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('token');
    const response = await fetchWithAuth(`${API_URL}/upload/avatar`, {
      method: 'POST',
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
      body: formData,
    });

    return handleResponse(response);
  },

  uploadCover: async (poemId: string, file: File): Promise<{ cover_url: string; poem: any }> => {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('token');
    const response = await fetchWithAuth(`${API_URL}/upload/cover/${poemId}`, {
      method: 'POST',
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
      body: formData,
    });

    return handleResponse(response);
  },
};

