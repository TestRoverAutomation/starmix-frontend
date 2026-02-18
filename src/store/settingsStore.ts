import { create } from "zustand";
import type { Mode } from "../api/endpoints";

type SettingsState = {
  mode: Mode;
  proMode: boolean;
  setMode: (m: Mode) => void;
  toggleProMode: () => void;
};

export const useSettingsStore = create<SettingsState>((set) => ({
  mode: "party",
  proMode: false,
  setMode: (mode) => set({ mode }),
  toggleProMode: () => set((s) => ({ proMode: !s.proMode })),
}));
