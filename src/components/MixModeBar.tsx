// components/MixModeBar.tsx
import React from "react";
import { View, Pressable, Text, StyleSheet } from "react-native";
import { useMixStore } from "../store/mixStore";

const MODES = [
  { key: "quick", label: "Quick" },
  { key: "beat", label: "Beat" },
  { key: "phrase", label: "Phrase AI" },
  { key: "smart", label: "Smart AI" },
];

export default function MixModeBar() {
  const { mode, setMode } = useMixStore();

  return (
    <View style={styles.row}>
      {MODES.map((m) => {
        const active = mode === m.key;
        return (
          <Pressable
            key={m.key}
            onPress={() => setMode(m.key as any)}
            style={[styles.btn, active && styles.active]}
          >
            <Text style={[styles.txt, active && styles.activeTxt]}>
              {m.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8, marginVertical: 10 },
  btn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#333",
    alignItems: "center",
  },
  active: { backgroundColor: "#222" },
  txt: { color: "#aaa", fontWeight: "600" },
  activeTxt: { color: "#fff" },
});
