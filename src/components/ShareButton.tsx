/**
 * ShareButton.tsx
 * CTA with:
 * - Shimmer glint effect (looping, UI thread)
 * - Press: scale-down → spring-up haptic-like feedback
 * - Expo Haptics on press
 */
import React, { useCallback } from "react";
import { StyleSheet, Text, Pressable, View } from "react-native";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withTiming,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import type { SharedValue } from "react-native-reanimated";
import { COLORS, FONTS } from "./theme";

interface ShareButtonProps {
  shareScale: SharedValue<number>;
  shareOpacity: SharedValue<number>;
  shimmerX: SharedValue<number>;
  onPress?: () => void;
}

const BUTTON_WIDTH = 320;

export function ShareButton({
  shareScale,
  shareOpacity,
  shimmerX,
  onPress,
}: ShareButtonProps) {
  // Local press scale — owned here
  const pressScale = useSharedValue(1);

  const triggerHaptic = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress?.();
  }, [onPress]);

  const handlePressIn = useCallback(() => {
    "worklet";
    pressScale.value = withSpring(0.93, {
      damping: 20,
      stiffness: 400,
      mass: 0.3,
    });
  }, []);

  const handlePressOut = useCallback(() => {
    "worklet";
    pressScale.value = withSpring(1, {
      damping: 8,
      stiffness: 200,
      mass: 0.5,
    });
    runOnJS(triggerHaptic)();
  }, [triggerHaptic, pressScale]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: shareOpacity.value,
    transform: [{ scale: shareScale.value * pressScale.value }],
  }));

  // Shimmer translates across the button — shimmerX goes -0.5 → 1.5
  const shimmerStyle = useAnimatedStyle(() => {
    const x = shimmerX.value * BUTTON_WIDTH - BUTTON_WIDTH * 0.3;
    return {
      transform: [{ translateX: x }, { skewX: "-15deg" }],
    };
  });

  return (
    <Animated.View style={[styles.outerWrap, containerStyle]}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.pressable}
      >
        <View style={styles.button}>
          {/* Gradient background via overlay layers (no LinearGradient dep) */}
          <View style={styles.gradientLayer1} />
          <View style={styles.gradientLayer2} />

          {/* Shimmer glint */}
          <Animated.View style={[styles.shimmer, shimmerStyle]} />

          <Text style={styles.btnText}>Share Result ↗</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    width: "100%",
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 12,
  },
  pressable: {
    width: "100%",
    borderRadius: 18,
    overflow: "hidden",
  },
  button: {
    height: 58,
    borderRadius: 18,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4C1D95",
  },
  gradientLayer1: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#7C3AED",
    opacity: 0.9,
  },
  gradientLayer2: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#3B82F6",
    opacity: 0.3,
  },
  shimmer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: "35%",
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  btnText: {
    fontFamily: FONTS.displayBold,
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
});
