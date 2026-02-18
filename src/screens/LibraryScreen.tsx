import React, { useState } from "react";
import {
  ScrollView,
  Text,
  Pressable,
  StyleSheet,
  View,
  ActivityIndicator,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";

import { analyzeTrack } from "../api/endpoints";
import { useLibraryStore } from "../store/libraryStore";
import TrackCard from "../components/TrackCard";

export default function LibraryScreen() {
  const tracks = useLibraryStore((s) => s.tracks);
  const addTrack = useLibraryStore((s) => s.addTrack);
  const updateTrack = useLibraryStore((s) => s.updateTrack);

  const [isImporting, setIsImporting] =
    useState(false);

  /* --------------------------------------------------
     IMPORT + ANALYZE (Non-blocking)
  -------------------------------------------------- */

  const handleImport = async () => {
    if (isImporting) return;

    const result =
      await DocumentPicker.getDocumentAsync({
        type: "audio/mpeg",
        multiple: true,
      });

    if (result.canceled) return;

    setIsImporting(true);

    try {
      // 🔥 Process sequentially (NOT Promise.all)
      for (const file of result.assets) {
        const id =
          Date.now() + "-" + Math.random();

        addTrack({
          id,
          name: file.name,
          uri: file.uri,
          status: "analyzing",
        });

        try {
          const response =
            await analyzeTrack(
              file.uri,
              file.name
            );

          updateTrack(id, {
            status: "done",
            analysis: response.data,
          });
        } catch (err) {
          updateTrack(id, {
            status: "error",
          });
        }

        // 🔥 Yield back to JS thread
        await new Promise((r) =>
          setTimeout(r, 50)
        );
      }
    } finally {
      setIsImporting(false);
    }
  };

  /* --------------------------------------------------
     RENDER
  -------------------------------------------------- */

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>
          Library
        </Text>
        <Text style={styles.subtitle}>
          Your analyzed tracks
        </Text>
      </View>

      <Pressable
        onPress={handleImport}
        disabled={isImporting}
        style={({ pressed }) => [
          styles.importButton,
          pressed && styles.importButtonPressed,
          isImporting &&
            styles.importButtonDisabled,
        ]}
      >
        {isImporting ? (
          <ActivityIndicator
            color="#ffffff"
          />
        ) : (
          <Text style={styles.importText}>
            + Import & Analyze MP3
          </Text>
        )}
      </Pressable>

      <View style={styles.trackList}>
        {tracks.map((track) => (
          <TrackCard
            key={track.id}
            track={track}
          />
        ))}
      </View>
    </ScrollView>
  );
}

/* --------------------------------------------------
   MODERN CLEAN DJ STYLES
-------------------------------------------------- */

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0f1115",
  },
  container: {
    padding: 20,
    gap: 20,
  },
  header: {
    marginBottom: 4,
  },
  title: {
    color: "#e6e8eb",
    fontSize: 26,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  subtitle: {
    color: "#8c96a3",
    fontSize: 14,
    marginTop: 4,
  },
  importButton: {
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: "#1c1f26",
    alignItems: "center",
  },
  importButtonPressed: {
    opacity: 0.7,
  },
  importButtonDisabled: {
    opacity: 0.5,
  },
  importText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "500",
  },
  trackList: {
    gap: 14,
  },
});
