import axios from 'axios';
import { AudiusTrack, AudiusUser, AudiusPlaylist } from '../types/audius';

const APP_NAME = 'PREMIUM_MUSIC_PLAYER';
const BASE_URL = 'https://api.audius.co';

const audiusApi = axios.create({
  baseURL: BASE_URL,
  params: {
    app_name: APP_NAME,
  },
});

export const AudiusService = {
  // Home Screen
  getTrendingTracks: async (): Promise<AudiusTrack[]> => {
    const response = await audiusApi.get('/v1/tracks/trending');
    return response.data.data;
  },

  getTrendingPlaylists: async (): Promise<AudiusPlaylist[]> => {
    const response = await audiusApi.get('/v1/playlists/trending');
    return response.data.data;
  },

  getTrendingArtists: async (): Promise<AudiusUser[]> => {
    const response = await audiusApi.get('/v1/users/trending');
    return response.data.data;
  },

  // Search Screen
  searchTracks: async (query: string): Promise<AudiusTrack[]> => {
    const response = await audiusApi.get('/v1/tracks/search', {
      params: { query },
    });
    return response.data.data;
  },

  searchArtists: async (query: string): Promise<AudiusUser[]> => {
    const response = await audiusApi.get('/v1/users/search', {
      params: { query },
    });
    return response.data.data;
  },

  searchPlaylists: async (query: string): Promise<AudiusPlaylist[]> => {
    const response = await audiusApi.get('/v1/playlists/search', {
      params: { query },
    });
    return response.data.data;
  },

  // Track / Player
  getTrackDetails: async (trackId: string): Promise<AudiusTrack> => {
    const response = await audiusApi.get(`/v1/tracks/${trackId}`);
    return response.data.data;
  },

  getStreamUrl: (trackId: string): string => {
    return `${BASE_URL}/v1/tracks/${trackId}/stream?app_name=${APP_NAME}`;
  },

  // Artist Screen
  getArtistDetails: async (userId: string): Promise<AudiusUser> => {
    const response = await audiusApi.get(`/v1/users/${userId}`);
    return response.data.data;
  },

  getArtistTracks: async (userId: string): Promise<AudiusTrack[]> => {
    const response = await audiusApi.get(`/v1/users/${userId}/tracks`);
    return response.data.data;
  },

  getArtistAlbums: async (userId: string): Promise<AudiusPlaylist[]> => {
    const response = await audiusApi.get(`/v1/users/${userId}/playlists`);
    return response.data.data;
  },

  // Playlist Screen
  getPlaylistDetails: async (playlistId: string): Promise<AudiusPlaylist & { tracks: AudiusTrack[] }> => {
    const response = await audiusApi.get(`/v1/playlists/${playlistId}`);
    // Audius /v1/playlists/{playlistId} usually returns the playlist directly or in a data array
    const playlist = Array.isArray(response.data.data) ? response.data.data[0] : response.data.data;
    const tracksResponse = await audiusApi.get(`/v1/playlists/${playlistId}/tracks`);
    return { ...playlist, tracks: tracksResponse.data.data };
  },
};

export default AudiusService;
