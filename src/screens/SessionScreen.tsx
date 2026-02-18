import React, { useState, useMemo, useCallback } from "react";
import { View, Text, ScrollView } from "react-native";

import { useLibraryStore } from "../store/libraryStore";
import { useSessionStore } from "../store/sessionStore";
import { useSettingsStore } from "../store/settingsStore";
import { useSessionController } from "../hooks/useSessionEngine";
import type { Track } from "../store/libraryStore";
import TrackCard from "../components/TrackCard";
import { sessionStyles as styles } from "./styles/sessionStyles";

type ActiveAction = {
  action: string;
  trackId: string | null;
} | null;

export default function SessionScreen() {
  const tracks = useLibraryStore((s) => s.tracks);
  const mode = useSettingsStore((s) => s.mode);

  const {
    currentTrackId,
    suggestedTrack,
    setCurrentTrack,
    setSuggestedTrack,
  } = useSessionStore();

  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [isPlayingNow, setIsPlayingNow] = useState<boolean>(false);
  const [activeAction, setActiveAction] = useState<ActiveAction>(null);

  const analyzedTracks: Track[] = useMemo(
    () =>
      tracks.filter(
        (t: Track) => Boolean(t.analysis) && Boolean(t.uri)
      ),
    [tracks]
  );

  const playingTrack: Track | null = useMemo(
    () =>
      analyzedTracks.find((t) => t.id === playingTrackId) ?? null,
    [analyzedTracks, playingTrackId]
  );

  const suggestedTrackResolved: Track | null = useMemo(() => {
    if (!suggestedTrack) return null;

    const byId = suggestedTrack.id
      ? analyzedTracks.find((t) => t.id === suggestedTrack.id)
      : null;
    if (byId) return byId;

    const byUri = suggestedTrack.uri
      ? analyzedTracks.find((t) => t.uri === suggestedTrack.uri)
      : null;
    if (byUri) return byUri;

    return suggestedTrack as Track;
  }, [suggestedTrack, analyzedTracks]);

  const { togglePlay, suggestNext, instantMix, aiMix } =
    useSessionController({
      playingTrack,
      analyzedTracks,
      mode,
      setCurrentTrackId: setCurrentTrack,
      setSuggestedTrack,
      setPlayingTrackId,
      setIsPlayingNow,
    });

  const execute = useCallback(
    async (
      action: string,
      trackId: string | null,
      fn: () => Promise<void>
    ) => {
      if (activeAction) return;

      try {
        setActiveAction({ action, trackId });
        await fn();
      } finally {
        setActiveAction(null);
      }
    },
    [activeAction]
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
    >
      <Text style={styles.title}>Session</Text>

      {analyzedTracks.map((track) => {
        const isPlaying = track.id === playingTrackId && isPlayingNow;
        const isBusy = activeAction?.trackId === track.id;
        const playLabel = isPlaying ? "Pause" : "Play";
        const isSuggestedBusy =
          activeAction?.trackId === (suggestedTrackResolved?.id ?? null);

        return (
          <View key={track.id}>
            <TrackCard
              track={track}
              isActive={track.id === currentTrackId}
              isBusy={isBusy}
              playLabel={playLabel}
              onPlay={() =>
                execute("play", track.id, () => togglePlay(track))
              }
              onInstantMix={() =>
                execute("instant", track.id, () => instantMix(track))
              }
              onAIMix={() =>
                execute("aimix", track.id, () => aiMix(track))
              }
              onAISuggest={() =>
                execute("suggest", track.id, () => suggestNext(track))
              }
            />

            {isBusy && (
              <Text style={{ color: "#facc15", marginTop: 6 }}>
                Buffering...
              </Text>
            )}

            {isPlaying && (
              <Text style={{ color: "#22c55e", marginTop: 6 }}>
                PLAYING
              </Text>
            )}

            {isPlaying && suggestedTrackResolved && (
              <View style={{ marginTop: 10 }}>
                <Text style={{ color: "#38bdf8", marginBottom: 6 }}>
                  Suggested Next Track
                </Text>
                <TrackCard
                  track={suggestedTrackResolved}
                  isBusy={isSuggestedBusy}
                  playLabel="Play"
                  onAIMix={() =>
                    execute(
                      "aimix-suggested",
                      suggestedTrackResolved.id ?? null,
                      () => aiMix(suggestedTrackResolved)
                    )
                  }
                />
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}
