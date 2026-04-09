/**
 * useScoreAnimation.ts
 * Encapsulates all Reanimated 3 animation logic for the score counter.
 * All animation values live on the UI thread — zero setState in callbacks.
 */
import {
  useSharedValue,
  withTiming,
  withSpring,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import { useCallback, useRef } from "react";

export type AnimationPhase =
  | "idle"
  | "counting"
  | "combo"
  | "rank"
  | "share"
  | "done";

interface UseScoreAnimationOptions {
  targetScore: number;
  countDuration?: number;
  onPhaseChange?: (phase: AnimationPhase) => void;
}

export function useScoreAnimation({
  targetScore,
  countDuration = 2200,
  onPhaseChange,
}: UseScoreAnimationOptions) {
  const scoreProgress = useSharedValue(0); // 0 → 1, drives displayed score
  const scoreScale = useSharedValue(1); // subtle overshoot on final digit
  const scoreOpacity = useSharedValue(0);

  const comboScale = useSharedValue(0);
  const comboOpacity = useSharedValue(0);
  const flamePulseScale = useSharedValue(1);
  const flamePulseOpacity = useSharedValue(1);

  const rankTranslateY = useSharedValue(60);
  const rankOpacity = useSharedValue(0);

  const shareScale = useSharedValue(0);
  const shareOpacity = useSharedValue(0);
  const shimmerX = useSharedValue(-1); // loops -1 → 2 (relative to button width)

  const confettiBurst = useSharedValue(0); // triggers Skia canvas

  const notifyPhase = useCallback(
    (phase: AnimationPhase) => {
      if (onPhaseChange) {
        onPhaseChange(phase); // Executes safely on the JS thread
      }
    },
    [onPhaseChange],
  );

  const startReveal = useCallback(() => {
    "worklet";

    // ── 1. Fade in score display ─────────────────────────────────────────
    scoreOpacity.value = withTiming(1, { duration: 300 });

    // ── 2. Count 0 → target with ease-out-expo curve ─────────────────────
    runOnJS(notifyPhase)("counting");
    scoreProgress.value = withTiming(
      1,
      {
        duration: countDuration,
        easing: Easing.out(Easing.exp),
      },
      (finished) => {
        if (!finished) return;

        // Slight overshoot bounce on the final score
        scoreScale.value = 1.08;
        scoreScale.value = withSpring(1, {
          damping: 8,
          stiffness: 200,
          mass: 0.6,
        });

        // Confetti burst signal
        confettiBurst.value = withTiming(1, { duration: 100 });

        // ── 3. Combo badge (200 ms after score done) ─────────────────────
        runOnJS(notifyPhase)("combo");
        comboOpacity.value = withTiming(1, { duration: 200 });
        comboScale.value = 0;
        comboScale.value = withSpring(1, {
          damping: 10,
          stiffness: 180,
          mass: 0.7,
          overshootClamping: false,
        });

        // Start flame looping pulse
        const pulseTiming = {
          duration: 700,
          easing: Easing.inOut(Easing.sin),
        };
        flamePulseScale.value = withTiming(1.18, pulseTiming);
        flamePulseOpacity.value = withTiming(0.65, pulseTiming);

        // ── 4. Rank card (200 ms stagger after combo) ────────────────────
        runOnJS(notifyPhase)("rank");
        rankOpacity.value = withTiming(1, {
          duration: 500,
          easing: Easing.out(Easing.quad),
        });
        rankTranslateY.value = withSpring(0, {
          damping: 18,
          stiffness: 150,
          mass: 0.8,
        });

        // ── 5. Share button ──────────────────────────────────────────────
        runOnJS(notifyPhase)("share");
        shareOpacity.value = withTiming(1, { duration: 400 });
        shareScale.value = 0;
        shareScale.value = withSpring(1, {
          damping: 12,
          stiffness: 160,
          mass: 0.6,
        });

        // Shimmer loop: runs entirely on UI thread
        shimmerX.value = withTiming(2, {
          duration: 1800,
          easing: Easing.linear,
        });

        runOnJS(notifyPhase)("done");
      },
    );
  }, []);

  /** Call when flame pulse animation completes — restart for loop */
  const onFlamePulseComplete = useCallback(() => {
    "worklet";
    const pulseTiming = { duration: 700, easing: Easing.inOut(Easing.sin) };
    const targetScale = flamePulseScale.value > 1.1 ? 1 : 1.18;
    const targetOpacity = flamePulseOpacity.value < 0.8 ? 1 : 0.65;
    flamePulseScale.value = withTiming(targetScale, pulseTiming, () => {
      onFlamePulseComplete();
    });
    flamePulseOpacity.value = withTiming(targetOpacity, pulseTiming);
  }, []);

  /** Share button press — brief scale-down then spring up */
  const onSharePress = useCallback(() => {
    "worklet";
    shareScale.value = 0.92;
    shareScale.value = withSpring(1, {
      damping: 8,
      stiffness: 300,
      mass: 0.4,
    });
  }, []);

  /** Reset all values for replay */
  const reset = useCallback(() => {
    "worklet";
    scoreProgress.value = 0;
    scoreScale.value = 1;
    scoreOpacity.value = 0;
    comboScale.value = 0;
    comboOpacity.value = 0;
    flamePulseScale.value = 1;
    flamePulseOpacity.value = 1;
    rankTranslateY.value = 60;
    rankOpacity.value = 0;
    shareScale.value = 0;
    shareOpacity.value = 0;
    shimmerX.value = -1;
    confettiBurst.value = 0;
  }, []);

  return {
    // Shared values
    scoreProgress,
    scoreScale,
    scoreOpacity,
    comboScale,
    comboOpacity,
    flamePulseScale,
    flamePulseOpacity,
    rankTranslateY,
    rankOpacity,
    shareScale,
    shareOpacity,
    shimmerX,
    confettiBurst,
    // Actions
    startReveal,
    onSharePress,
    onFlamePulseComplete,
    reset,
  };
}
