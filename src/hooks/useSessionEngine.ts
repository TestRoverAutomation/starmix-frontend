import { useCallback } from "react";
import { Alert } from "react-native";
import { autoNext, Mode } from "../api/endpoints";
import {
  playTrack,
  pauseTrack,
  resumeTrack,
  isTrackPlaying,
  crossfadeAtTime,
  getPlaybackPositionMs,
} from "../services/audioEngine";
import type { Track } from "../store/libraryStore";

type PhraseArray = number[] | undefined | null;

interface SessionControllerParams {
  playingTrack: Track | null;
  analyzedTracks: Track[];
  mode: Mode;
  setCurrentTrackId: (id: string | null) => void;
  setSuggestedTrack: (track: Track | null) => void;
  setPlayingTrackId: (id: string | null) => void;
  setIsPlayingNow: (playing: boolean) => void;
}

export function useSessionController({
  playingTrack,
  analyzedTracks,
  mode,
  setCurrentTrackId,
  setSuggestedTrack,
  setPlayingTrackId,
  setIsPlayingNow,
}: SessionControllerParams) {
  const togglePlay = useCallback(
    async (track: Track): Promise<void> => {
      const enginePlaying = await isTrackPlaying();
      const isSameTrack = playingTrack?.id === track.id;

      if (isSameTrack) {
        if (enginePlaying) {
          await pauseTrack();
          setIsPlayingNow(false);
        } else {
          await resumeTrack();
          setCurrentTrackId(track.id);
          setPlayingTrackId(track.id);
          setIsPlayingNow(true);
        }
        return;
      }

      await playTrack(track.uri);
      setCurrentTrackId(track.id);
      setPlayingTrackId(track.id);
      setIsPlayingNow(true);
    },
    [playingTrack, setCurrentTrackId, setPlayingTrackId, setIsPlayingNow]
  );

  const suggestNext = useCallback(
    async (sourceTrack?: Track): Promise<void> => {
      const baseTrack = sourceTrack ?? playingTrack;

      if (!baseTrack) {
        Alert.alert("Play a track first");
        return;
      }

      try {
        const result = await autoNext(
          {
            id: baseTrack.id,
            name: baseTrack.name,
            uri: baseTrack.uri,
            ...baseTrack.analysis,
          },
          analyzedTracks.map((t) => ({
            id: t.id,
            name: t.name,
            uri: t.uri,
            ...t.analysis,
          })),
          null,
          mode
        );

        const next = result?.data?.next_track ?? null;
        if (!next?.uri) {
          Alert.alert("No suggestion available");
          return;
        }

        setSuggestedTrack(next);
      } catch {
        Alert.alert("AI suggestion failed");
      }
    },
    [playingTrack, analyzedTracks, mode, setSuggestedTrack]
  );

  const instantMix = useCallback(
    async (target: Track): Promise<void> => {
      if (!playingTrack) {
        Alert.alert("Play a track first");
        return;
      }

      await crossfadeAtTime(
        target.uri,
        0,
        3000,
        0
      );

      setCurrentTrackId(target.id);
      setPlayingTrackId(target.id);
      setIsPlayingNow(true);
      setSuggestedTrack(null);
    },
    [
      playingTrack,
      setCurrentTrackId,
      setPlayingTrackId,
      setIsPlayingNow,
      setSuggestedTrack,
    ]
  );

  const aiMix = useCallback(
    async (target: Track): Promise<void> => {
      if (!playingTrack) {
        Alert.alert("Play a track first");
        return;
      }

      const phraseA: PhraseArray =
        playingTrack.analysis?.phrase_starts ??
        playingTrack.analysis?.phrase_starts_sec;

      if (!phraseA || phraseA.length === 0) {
        Alert.alert("No phrase data in current track");
        return;
      }

      const posMs = await getPlaybackPositionMs();
      const posSec = posMs / 1000;
      const nextPhrase = phraseA.find((p) => p > posSec + 2);

      const delayMs = nextPhrase
        ? Math.max(0, (nextPhrase - posSec) * 1000)
        : 2000;

      const phraseB: PhraseArray =
        target.analysis?.phrase_starts ??
        target.analysis?.phrase_starts_sec;

      const targetStartMs =
        phraseB && phraseB.length > 0
          ? phraseB[0] * 1000
          : 0;

      await crossfadeAtTime(
        target.uri,
        delayMs,
        3000,
        targetStartMs
      );

      setCurrentTrackId(target.id);
      setPlayingTrackId(target.id);
      setIsPlayingNow(true);
      setSuggestedTrack(null);
    },
    [
      playingTrack,
      setCurrentTrackId,
      setPlayingTrackId,
      setIsPlayingNow,
      setSuggestedTrack,
    ]
  );

  return {
    togglePlay,
    suggestNext,
    instantMix,
    aiMix,
  };
}
