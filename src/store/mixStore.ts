// store/mixStore.ts
import { create } from "zustand";

export type MixMode = "quick" | "beat" | "phrase" | "smart";

interface MixState {
  mode: MixMode;
  setMode: (mode: MixMode) => void;
}

export const useMixStore = create<MixState>((set) => ({
  mode: "quick",
  setMode: (mode) => set({ mode }),
}));
