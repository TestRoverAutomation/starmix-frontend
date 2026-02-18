import React from "react";
import { View, Text, Pressable } from "react-native";
import type { Mode } from "../api/endpoints";
import { useSettingsStore } from "../store/settingsStore";

const MODES: Mode[] = ["warmup", "party", "festival", "car", "chill"];

export default function ModePicker() {
  const mode = useSettingsStore((s) => s.mode);
  const setMode = useSettingsStore((s) => s.setMode);

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {MODES.map((m) => (
        <Pressable
          key={m}
          onPress={() => setMode(m)}
          style={{
            paddingVertical: 8,
            paddingHorizontal: 12,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: "#333",
            backgroundColor: mode === m ? "#222" : "transparent",
          }}
        >
          <Text style={{ color: "#fff" }}>{m}</Text>
        </Pressable>
      ))}
    </View>
  );
}
