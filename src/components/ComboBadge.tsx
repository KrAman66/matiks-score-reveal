/**
 * ComboBadge.tsx
 * 🔥 Combo Streak Badge with:
 * - Entry: scale 0 → 1.15 → 1.0 (spring bounce via useScoreAnimation)
 * - Flame: looping pulse (scale + opacity) using withRepeat on UI thread
 */
import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import type { SharedValue } from "react-native-reanimated";
import { COLORS, FONTS } from "./theme";

interface ComboBadgeProps {
  comboScale: SharedValue<number>;
  comboOpacity: SharedValue<number>;
  streakCount?: number;
}

export function ComboBadge({
  comboScale,
  comboOpacity,
  streakCount = 7,
}: ComboBadgeProps) {
  // Local shared values for the flame pulse — owned by this component
  const flameScale = useSharedValue(1);
  const flameOpacity = useSharedValue(1);

  useEffect(() => {
    // Start looping pulse — pure UI thread, no JS involvement after kick-off
    const pulseDuration = 700;
    const pulseEasing = Easing.inOut(Easing.sin);

    flameScale.value = withRepeat(
      withSequence(
        withTiming(1.22, { duration: pulseDuration, easing: pulseEasing }),
        withTiming(1.0, { duration: pulseDuration, easing: pulseEasing }),
      ),
      -1, // infinite
      false,
    );
    flameOpacity.value = withRepeat(
      withSequence(
        withTiming(0.6, { duration: pulseDuration, easing: pulseEasing }),
        withTiming(1.0, { duration: pulseDuration, easing: pulseEasing }),
      ),
      -1,
      false,
    );
  }, []);

  const badgeStyle = useAnimatedStyle(() => ({
    opacity: comboOpacity.value,
    transform: [{ scale: comboScale.value }],
  }));

  const flameStyle = useAnimatedStyle(() => ({
    transform: [{ scale: flameScale.value }],
    opacity: flameOpacity.value,
  }));

  return (
    <Animated.View style={[styles.badge, badgeStyle]}>
      <Animated.Text style={[styles.flame, flameStyle]}>🔥</Animated.Text>
      <View style={styles.textWrap}>
        <Text style={styles.countText}>{streakCount}</Text>
        <Text style={styles.labelText}> Combo Streak!</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 24,
    paddingVertical: 13,
    backgroundColor: "rgba(255, 69, 0, 0.12)",
    borderWidth: 1.5,
    borderColor: "rgba(255, 100, 0, 0.3)",
    borderRadius: 50,
  },
  flame: {
    fontSize: 26,
  },
  textWrap: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  countText: {
    fontFamily: FONTS.displayBold,
    fontSize: 20,
    fontWeight: "800",
    color: "#FF8C00",
  },
  labelText: {
    fontFamily: FONTS.displayBold,
    fontSize: 17,
    fontWeight: "700",
    color: "#FF8C00",
  },
});
