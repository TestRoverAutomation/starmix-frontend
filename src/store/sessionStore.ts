import { create } from "zustand";

type SessionState = {
  // Core session state
  currentTrackId: string | null;
  suggestedTrack: any | null;

  // Playback state (for Mini Player)
  isPlaying: boolean;
  positionMs: number;
  durationMs: number;

  // Actions
  setCurrentTrack: (id: string | null) => void;
  setSuggestedTrack: (track: any | null) => void;

  setIsPlaying: (value: boolean) => void;
  setPosition: (pos: number) => void;
  setDuration: (dur: number) => void;

  resetPlaybackState: () => void;
};

export const useSessionStore = create<SessionState>((set) => ({
  // Session
  currentTrackId: null,
  suggestedTrack: null,

  // Playback
  isPlaying: false,
  positionMs: 0,
  durationMs: 0,

  // Setters
  setCurrentTrack: (id) => set({ currentTrackId: id }),
  setSuggestedTrack: (track) => set({ suggestedTrack: track }),

  setIsPlaying: (value) => set({ isPlaying: value }),
  setPosition: (pos) => set({ positionMs: pos }),
  setDuration: (dur) => set({ durationMs: dur }),

  resetPlaybackState: () =>
    set({
      isPlaying: false,
      positionMs: 0,
      durationMs: 0,
    }),
}));
