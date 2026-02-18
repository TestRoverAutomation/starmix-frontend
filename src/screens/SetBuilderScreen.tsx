import React from "react";
import { Text, ScrollView } from "react-native";

export default function SetBuilderScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#0E0E11" }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700" }}>Set Builder</Text>
      <Text style={{ color: "#aaa", marginTop: 8 }}>
        Next: select crate + call /optimize-playlist + render ordered set with transition risk.
      </Text>
    </ScrollView>
  );
}
