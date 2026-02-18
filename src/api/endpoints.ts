import { ENV } from "../config/env";
import * as FileSystem from "expo-file-system";
import { Platform } from "react-native";
import axios from "axios";

export type Mode = "warmup" | "party" | "festival" | "car" | "chill";

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  detail?: string;
};

/* ---------------- HEALTH ---------------- */

export async function health() {
  const res = await fetch(`${ENV.API_BASE_URL}/`);
  if (!res.ok) throw new Error("Health check failed");
  return res.json();
}

/* ---------------- ANALYZE (Base64) ---------------- */


export async function analyzeTrack(fileUri: string, fileName: string) {
  const formData = new FormData();

  formData.append("file", {
    uri: fileUri,
    name: fileName,
    type: "audio/mpeg",
  } as any);

  const response = await fetch(`${ENV.API_BASE_URL}/analyze`, {
    method: "POST",
    body: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Upload failed: ${text}`);
  }

  return response.json();
}




/* ---------------- SUGGEST TRANSITION ---------------- */

export async function suggestTransition(
  current_track: any,
  next_track: any
) {
  const res = await fetch(`${ENV.API_BASE_URL}/suggest-transition`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ current_track, next_track }),
  });

  if (!res.ok) throw new Error("Suggest transition failed");
  return res.json();
}

/* ---------------- AUTO NEXT ---------------- */

export async function autoNext(
  current_track: any,
  library: any[],
  session_state: any | null,
  mode: Mode
) {
  const res = await fetch(`${ENV.API_BASE_URL}/auto-next`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      current_track,
      library,
      session_state,
      mode,
    }),
  });

  if (!res.ok) throw new Error("Auto next failed");
  return res.json();
}

/* ---------------- OPTIMIZE PLAYLIST ---------------- */

export async function optimizePlaylist(
  tracks: any[],
  start_track_id: string | null,
  config: any | null,
  mode: Mode
) {
  const res = await fetch(`${ENV.API_BASE_URL}/optimize-playlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tracks,
      start_track_id,
      config,
      mode,
    }),
  });

  if (!res.ok) throw new Error("Optimize playlist failed");
  return res.json();
}
