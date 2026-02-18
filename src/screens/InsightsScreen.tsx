import React from "react";
import { Text, ScrollView } from "react-native";

export default function InsightsScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#0E0E11" }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700" }}>Insights</Text>
      <Text style={{ color: "#aaa", marginTop: 8 }}>
        Next: show analyzed track stats + BPM distribution + upgrade hooks later.
      </Text>
    </ScrollView>
  );
}
