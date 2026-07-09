import axios from 'axios';
import { MusicBrainzArtistResponse } from '../types/musicbrainz';

const BASE_URL = 'https://musicbrainz.org/ws/2';

const musicbrainzApi = axios.create({
  baseURL: BASE_URL,
  headers: {
    'User-Agent': 'MusicPlayer/1.0.0 ( contact-email@example.com )', // Good practice for MusicBrainz API
    'Accept': 'application/json',
  },
});

export const MusicBrainzService = {
  getArtists: async (offset: number = 0, limit: number = 100): Promise<MusicBrainzArtistResponse> => {
    const response = await musicbrainzApi.get('/artist', {
      params: {
        query: '*',
        limit,
        offset,
        fmt: 'json',
      },
    });
    return response.data;
  },
};

export default MusicBrainzService;
