import apiClient from './apiClient';

export const MusicService = {
  getTrendingSongs: async () => {
    // const response = await apiClient.get('/songs/trending');
    // return response.data;

    // Fallback to mock for now
    return new Promise((resolve) => {
      setTimeout(() => resolve([]), 1000);
    });
  },

  searchSongs: async (query: string) => {
    const response = await apiClient.get(`/songs/search?q=${query}`);
    return response.data;
  },

  getAlbums: async () => {
    const response = await apiClient.get('/albums');
    return response.data;
  },

  getArtistDetails: async (id: string) => {
    const response = await apiClient.get(`/artists/${id}`);
    return response.data;
  },

  toggleLike: async (songId: string) => {
    const response = await apiClient.post(`/songs/${songId}/like`);
    return response.data;
  },
};
