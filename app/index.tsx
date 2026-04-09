/**
 * app/index.tsx — Root screen (Expo Router)
 */
import React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet } from "react-native";
import { ScoreRevealScreen } from "../src/components/ScoreRevealScreen";

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <ScoreRevealScreen />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
