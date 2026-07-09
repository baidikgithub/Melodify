export interface MusicBrainzArtist {
  id: string;
  name: string;
  type?: string;
  country?: string;
  disambiguation?: string;
  score?: number;
  area?: {
    id: string;
    name: string;
    'sort-name': string;
  };
  'life-span'?: {
    begin?: string;
    end?: string;
    ended?: boolean;
  };
}

export interface MusicBrainzArtistResponse {
  created: string;
  count: number;
  offset: number;
  artists: MusicBrainzArtist[];
}
