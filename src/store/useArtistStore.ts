import { create } from 'zustand';
import { MusicBrainzArtist } from '../types/musicbrainz';
import { MusicBrainzService } from '../services/musicbrainz.service';

interface ArtistState {
  artists: MusicBrainzArtist[];
  totalCount: number;
  offset: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  selectedCountry: string | null;
  searchQuery: string;
  fetchArtists: (reset?: boolean) => Promise<void>;
  setSelectedCountry: (country: string | null) => void;
  setSearchQuery: (query: string) => void;
  reset: () => void;
}

export const useArtistStore = create<ArtistState>((set, get) => ({
  artists: [],
  totalCount: 0,
  offset: 0,
  isLoading: false,
  isLoadingMore: false,
  error: null,
  hasMore: true,
  selectedCountry: null,
  searchQuery: '',

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setSelectedCountry: (country) => {
    const currentState = get();
    if (currentState.selectedCountry === country) return;

    set({ selectedCountry: country });

    // Check if we have enough items for this filter
    const state = get();
    if (country) {
      const filteredCount = state.artists.filter(a => a.country === country).length;
      if (filteredCount < 20 && state.hasMore && !state.isLoading && !state.isLoadingMore) {
        state.fetchArtists(false);
      }
    }
  },

  fetchArtists: async (reset = false) => {
    const { offset, isLoading, isLoadingMore, hasMore, selectedCountry } = get();

    // Prevent multiple simultaneous calls
    if ((isLoading || isLoadingMore) && !reset) return;
    if (!hasMore && !reset) return;

    if (reset) {
      set({ isLoading: true, error: null, offset: 0, hasMore: true, artists: [] });
    } else {
      set({ isLoadingMore: true, error: null });
    }

    try {
      const currentOffset = reset ? 0 : offset;
      const response = await MusicBrainzService.getArtists(currentOffset);

      const newArtists = response.artists || [];
      const totalCount = response.count || 0;

      set((state) => {
        // Prevent duplicates
        const existingIds = new Set(state.artists.map(a => a.id));
        const filteredNewArtists = newArtists.filter(a => !existingIds.has(a.id));

        const updatedArtists = [...state.artists, ...filteredNewArtists];
        const newOffset = currentOffset + newArtists.length;

        return {
          artists: updatedArtists,
          totalCount,
          offset: newOffset,
          hasMore: newOffset < totalCount,
          isLoading: false,
          isLoadingMore: false,
        };
      });

      // Recursive fetch if filter not satisfied, with a small delay to avoid hammering the API
      const updatedState = get();
      if (updatedState.selectedCountry && updatedState.hasMore) {
        const filteredCount = updatedState.artists.filter(
          a => a.country === updatedState.selectedCountry
        ).length;

        // If we haven't found enough artists for the selected country, fetch next page
        if (filteredCount < 10) {
          // Add a small safety to prevent infinite loops if offset doesn't increase
          if (newArtists.length > 0) {
             setTimeout(() => {
                get().fetchArtists(false);
             }, 100);
          }
        }
      }
    } catch (error: any) {
      set({
        error: error.message || 'Failed to fetch artists',
        isLoading: false,
        isLoadingMore: false,
      });
    }
  },

  reset: () => set({
    artists: [],
    totalCount: 0,
    offset: 0,
    isLoading: false,
    isLoadingMore: false,
    error: null,
    hasMore: true,
    selectedCountry: null,
  }),
}));
