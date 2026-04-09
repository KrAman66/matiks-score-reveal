/**
 * ScoreCounter.tsx
 * Animated score display driven by Reanimated 3 shared values.
 * Uses useDerivedValue + useAnimatedStyle — stays on UI thread.
 */
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useAnimatedProps,
} from "react-native-reanimated";
import type { SharedValue } from "react-native-reanimated";
import { COLORS, FONTS } from "./theme";

// Animated.Text requires animatedProps for text content on UI thread
const AnimatedText = Animated.createAnimatedComponent(Text);

interface ScoreCounterProps {
  scoreProgress: SharedValue<number>;
  scoreScale: SharedValue<number>;
  scoreOpacity: SharedValue<number>;
  targetScore: number;
}

export function ScoreCounter({
  scoreProgress,
  scoreScale,
  scoreOpacity,
  targetScore,
}: ScoreCounterProps) {
  // Derive the display string on the UI thread — no JS bridge round-trip
  const displayValue = useDerivedValue(() => {
    const v = Math.round(scoreProgress.value * targetScore);
    // Simple thousand-separator without Intl (works on all RN environments)
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  });

  const animatedProps = useAnimatedProps(() => ({
    text: displayValue.value,
    children: displayValue.value,
  }));

  const containerStyle = useAnimatedStyle(() => ({
    opacity: scoreOpacity.value,
    transform: [{ scale: scoreScale.value }],
  }));

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>FINAL SCORE</Text>
      <AnimatedText style={styles.scoreText} animatedProps={animatedProps}>
        {/* Fallback for platforms where animatedProps on Text isn't supported */}
        0
      </AnimatedText>
      <View style={styles.glowLine} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginVertical: 8,
  },
  label: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    letterSpacing: 3,
    color: COLORS.muted,
    marginBottom: 8,
  },
  scoreText: {
    fontFamily: FONTS.displayBold,
    fontSize: 80,
    fontWeight: "800",
    color: COLORS.accent,
    lineHeight: 90,
    includeFontPadding: false,
  },
  glowLine: {
    width: 80,
    height: 2,
    backgroundColor: COLORS.accent,
    borderRadius: 1,
    opacity: 0.5,
    marginTop: 4,
  },
});
