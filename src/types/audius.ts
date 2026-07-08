export interface AudiusTrack {
  id: string;
  title: string;
  artwork: {
    '150x150': string;
    '480x480': string;
    '1000x1000': string;
  };
  description: string;
  genre: string;
  mood: string;
  release_date: string;
  duration: number;
  user: AudiusUser;
  play_count: number;
  waveform?: {
    data: number[];
  };
}

export interface AudiusUser {
  id: string;
  name: string;
  handle: string;
  profile_picture: {
    '150x150': string;
    '480x480': string;
    '1000x1000': string;
  };
  bio: string;
  location: string;
  follower_count: number;
  following_count: number;
  track_count: number;
}

export interface AudiusPlaylist {
  id: string;
  playlist_name: string;
  description: string;
  artwork: {
    '150x150': string;
    '480x480': string;
    '1000x1000': string;
  };
  user: AudiusUser;
  track_count: number;
  is_album: boolean;
  repost_count?: number;
  favorite_count?: number;
  total_play_count?: number;
  updated_at?: string;
}
