import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

type TrackAnalysis = {
  avg_energy?: number | null;
  avg_vocal_presence?: number | null;
  beatgrid?: {
    tempo?: number | null;
  } | null;
  key?: string | null;
  camelot?: string | null;
};

type Track = {
  name?: string | null;
  analysis?: TrackAnalysis | null;
};

type Props = {
  track: Track | null;
  isActive?: boolean;
  playLabel?: string;
  isBusy?: boolean;
  onPlay?: () => void;
  onInstantMix?: () => void;
  onAIMix?: () => void;
  onAISuggest?: () => void;
};

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export default function TrackCard({
  track,
  isActive = false,
  playLabel = "Play",
  isBusy = false,
  onPlay,
  onInstantMix,
  onAIMix,
  onAISuggest,
}: Props) {
  const analysis = track?.analysis ?? null;

  const energy = typeof analysis?.avg_energy === "number" ? analysis.avg_energy : 0;
  const vocal =
    typeof analysis?.avg_vocal_presence === "number"
      ? analysis.avg_vocal_presence
      : 0;

  const energyPercent = clamp01(energy * 2);
  const vocalPercent = clamp01(vocal);

  const tempo = analysis?.beatgrid?.tempo;
  const bpm = typeof tempo === "number" ? Math.round(tempo) : null;
  const trackName = track?.name?.trim() || "Unknown Track";
  const keyLabel =
    analysis && (analysis.key || analysis.camelot)
      ? `${analysis.key ?? "Unknown Key"} (${analysis.camelot ?? "N/A"})`
      : null;

  return (
    <View style={[styles.container, isActive && styles.activeContainer]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.trackName} numberOfLines={1}>
          {trackName}
        </Text>

        {analysis && bpm !== null && (
          <Text style={styles.bpmText}>
            {bpm} BPM
          </Text>
        )}
      </View>

      {/* Key Info */}
      {keyLabel && (
        <View style={styles.keyBadge}>
          <Text style={styles.keyText}>
            {keyLabel}
          </Text>
        </View>
      )}

      {/* Energy Bar */}
      {analysis && (
        <View>
          <Text style={styles.metricLabel}>Energy</Text>
          <View style={styles.metricTrack}>
            <View
              style={{
                width: `${energyPercent * 100}%`,
                ...styles.energyFill,
              }}
            />
          </View>
        </View>
      )}

      {/* Vocal Bar */}
      {analysis && (
        <View>
          <Text style={styles.metricLabel}>Vocal Presence</Text>
          <View style={styles.metricTrack}>
            <View
              style={{
                width: `${vocalPercent * 100}%`,
                ...styles.vocalFill,
              }}
            />
          </View>
        </View>
      )}

    {/* Action Buttons */}
{analysis && (
  <View style={styles.actionsRow}>
    {onPlay && (
      <Pressable
        onPress={onPlay}
        style={[styles.button, isBusy && styles.buttonDisabled]}
        disabled={isBusy}
      >
        <Text style={styles.playText}>{playLabel}</Text>
      </Pressable>
    )}

    {onInstantMix && (
      <Pressable
        onPress={onInstantMix}
        style={[styles.button, isBusy && styles.buttonDisabled]}
        disabled={isBusy}
      >
        <Text style={styles.mixText}>Instant Mix</Text>
      </Pressable>
    )}

    {onAIMix && (
      <Pressable
        onPress={onAIMix}
        style={[styles.button, isBusy && styles.buttonDisabled]}
        disabled={isBusy}
      >
        <Text style={styles.aiMixText}>AI Mix</Text>
      </Pressable>
    )}

    {onAISuggest && (
      <Pressable
        onPress={onAISuggest}
        style={[styles.button, isBusy && styles.buttonDisabled]}
        disabled={isBusy}
      >
        <Text style={styles.suggestText}>AI Suggest</Text>
      </Pressable>
    )}
  </View>
)}


      {!analysis && (
        <Text style={styles.analyzingText}>Analyzing...</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#15151a",
    gap: 12,
  },
  activeContainer: {
    backgroundColor: "#1f1f2b",
    borderWidth: 1,
    borderColor: "#2196F3",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  trackName: {
    color: "#fff",
    fontWeight: "600",
    flex: 1,
  },
  bpmText: {
    color: "#0ff",
    fontWeight: "700",
    fontSize: 14,
  },
  keyBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#222",
  },
  keyText: {
    color: "#fff",
    fontSize: 12,
  },
  metricLabel: {
    color: "#aaa",
    fontSize: 12,
  },
  metricTrack: {
    height: 6,
    backgroundColor: "#222",
    borderRadius: 4,
    marginTop: 4,
  },
  energyFill: {
    height: 6,
    borderRadius: 4,
    backgroundColor: "#00ff88",
  },
  vocalFill: {
    height: 6,
    borderRadius: 4,
    backgroundColor: "#ff4081",
  },
  actionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#1f1f25",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  playText: {
    color: "#00ff88",
    fontWeight: "600",
  },
  mixText: {
    color: "#2196F3",
    fontWeight: "600",
  },
  aiMixText: {
    color: "#ffcc00",
    fontWeight: "600",
  },
  suggestText: {
    color: "#aaa",
    fontWeight: "600",
  },
  analyzingText: {
    color: "#888",
  },
});
