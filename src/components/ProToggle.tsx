import React from "react";
import { View, Text, Switch } from "react-native";
import { useSettingsStore } from "../store/settingsStore";

export default function ProToggle() {
  const proMode = useSettingsStore((s) => s.proMode);
  const toggle = useSettingsStore((s) => s.toggleProMode);

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Text style={{ color: "#fff" }}>Pro Mode</Text>
      <Switch value={proMode} onValueChange={toggle} />
    </View>
  );
}
