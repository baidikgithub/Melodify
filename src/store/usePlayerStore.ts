import { create } from 'zustand';

export interface Song {
  id: string;
  title: string;
  artist: string;
  artwork: string;
  url: string;
  duration?: number;
}

interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  setCurrentSong: (song: Song) => void;
  setQueue: (songs: Song[]) => void;
  togglePlay: () => void;
  nextSong: () => void;
  previousSong: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentSong: null,
  isPlaying: false,
  queue: [],
  setCurrentSong: (song) => set({ currentSong: song, isPlaying: true }),
  setQueue: (songs) => set({ queue: songs }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  nextSong: () => {
    const { queue, currentSong } = get();
    if (!currentSong || queue.length === 0) return;
    const currentIndex = queue.findIndex((s) => s.id === currentSong.id);
    const nextIndex = (currentIndex + 1) % queue.length;
    set({ currentSong: queue[nextIndex], isPlaying: true });
  },
  previousSong: () => {
    const { queue, currentSong } = get();
    if (!currentSong || queue.length === 0) return;
    const currentIndex = queue.findIndex((s) => s.id === currentSong.id);
    const prevIndex = (currentIndex - 1 + queue.length) % queue.length;
    set({ currentSong: queue[prevIndex], isPlaying: true });
  },
}));
