import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import SessionScreen from "../../screens/SessionScreen";
import LibraryScreen from "../../screens/LibraryScreen";
import SetBuilderScreen from "../../screens/SetBuilderScreen";
import InsightsScreen from "../../screens/InsightsScreen";

export type TabsParamList = {
  Session: undefined;
  Library: undefined;
  SetBuilder: undefined;
  Insights: undefined;
};

const Tab = createBottomTabNavigator<TabsParamList>();

export default function TabsNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: true }}>
      <Tab.Screen name="Session" component={SessionScreen} />
      <Tab.Screen name="Library" component={LibraryScreen} />
      <Tab.Screen name="SetBuilder" component={SetBuilderScreen} />
      <Tab.Screen name="Insights" component={InsightsScreen} />
    </Tab.Navigator>
  );
}
