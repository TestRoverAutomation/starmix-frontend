import { create } from "zustand";

export type Track = {
  id: string;
  name: string;
  uri: string;
  analysis?: any;
  status: "idle" | "analyzing" | "done" | "error";
};

type LibraryState = {
  tracks: Track[];
  addTrack: (track: Track) => void;
  updateTrack: (id: string, data: Partial<Track>) => void;
};

export const useLibraryStore = create<LibraryState>((set) => ({
  tracks: [],
  addTrack: (track) =>
    set((state) => ({ tracks: [...state.tracks, track] })),
  updateTrack: (id, data) =>
    set((state) => ({
      tracks: state.tracks.map((t) =>
        t.id === id ? { ...t, ...data } : t
      ),
    })),
}));
;