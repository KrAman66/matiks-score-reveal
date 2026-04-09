/**
 * ScoreRevealScreen.tsx
 * Orchestrates all animation sequences after a Matiks multiplayer math duel.
 *
 * Animation timeline:
 *   0ms      → Score counter begins ticking (0 → 2840, ease-out-expo)
 *   ~2200ms  → Score done → overshoot bounce → confetti burst
 *   ~2400ms  → Combo badge springs in (scale 0→1.15→1.0)
 *   ~2600ms  → Rank card slides up + fades in (200ms stagger)
 *   ~3000ms  → Share button springs in, shimmer loop starts
 *
 * Architecture:
 * - All Reanimated values are shared values — live on UI thread
 * - No setState inside animation callbacks (Reanimated rule)
 * - withRepeat animations (flame, shimmer) kicked off once and loop forever
 * - Confetti runs on Skia render thread (bonus)
 */
import React, { useCallback, useEffect } from "react";
import {
  Dimensions,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  Easing,
  runOnUI,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { useScoreAnimation } from "../hooks/useScoreAnimation";
import { ScoreCounter } from "./ScoreCounter";
import { ComboBadge } from "./ComboBadge";
import { RankCard } from "./RankCard";
import { ShareButton } from "./ShareButton";
import { ConfettiCanvas } from "./ConfettiCanvas";
import { COLORS } from "./theme";

const { width: W, height: H } = Dimensions.get("window");

// ── Game result data (would come from navigation params in production) ────────
const GAME_RESULT = {
  score: 2840,
  comboStreak: 7,
  rank: 3,
  totalPlayers: 1200,
} as const;

export function ScoreRevealScreen() {
  const {
    scoreProgress,
    scoreScale,
    scoreOpacity,
    comboScale,
    comboOpacity,
    rankTranslateY,
    rankOpacity,
    shareScale,
    shareOpacity,
    shimmerX,
    confettiBurst,
    startReveal,
    onSharePress,
    reset,
  } = useScoreAnimation({
    targetScore: GAME_RESULT.score,
    countDuration: 2200,
  });

  // Start the full animation sequence on mount
  useEffect(() => {
    // Stagger: kick off on UI thread after a brief mount delay
    const timer = setTimeout(() => {
      runOnUI(() => {
        "worklet";
        startReveal();
      })();
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  // Shimmer loop — start once the button becomes visible
  // (Called from within startReveal via withTiming callback, looped here)
  useEffect(() => {
    const loopShimmer = () => {
      shimmerX.value = -0.5;
      shimmerX.value = withRepeat(
        withTiming(1.5, { duration: 1800, easing: Easing.linear }),
        -1,
        false,
      );
    };
    const t = setTimeout(loopShimmer, 3200);
    return () => clearTimeout(t);
  }, []);

  const handleReplay = useCallback(() => {
    runOnUI(() => {
      "worklet";
      reset();
    })();
    setTimeout(() => {
      runOnUI(() => {
        "worklet";
        startReveal();
      })();
    }, 200);
  }, []);

  const handleShare = useCallback(() => {
    runOnUI(() => {
      "worklet";
      onSharePress();
    })();
    // In production: Share.share({ message: `I scored ${GAME_RESULT.score} on Matiks! 🔥` });
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      {/* Skia confetti layer — renders above everything */}
      <ConfettiCanvas
        triggerValue={confettiBurst}
        originX={W / 2}
        originY={H * 0.3}
        count={120}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.brand}>MATIKS</Text>
          <Text style={styles.subtitle}>Math Duel Complete</Text>
        </View>

        {/* Score Counter */}
        <View style={styles.scoreSection}>
          <ScoreCounter
            scoreProgress={scoreProgress}
            scoreScale={scoreScale}
            scoreOpacity={scoreOpacity}
            targetScore={GAME_RESULT.score}
          />
        </View>

        {/* Combo Badge */}
        <View style={styles.comboSection}>
          <ComboBadge
            comboScale={comboScale}
            comboOpacity={comboOpacity}
            streakCount={GAME_RESULT.comboStreak}
          />
        </View>

        {/* Rank Card */}
        <View style={styles.rankSection}>
          <RankCard
            rankTranslateY={rankTranslateY}
            rankOpacity={rankOpacity}
            rank={GAME_RESULT.rank}
            totalPlayers={GAME_RESULT.totalPlayers}
          />
        </View>

        {/* Share Button */}
        <View style={styles.shareSection}>
          <ShareButton
            shareScale={shareScale}
            shareOpacity={shareOpacity}
            shimmerX={shimmerX}
            onPress={handleShare}
          />
        </View>

        {/* Replay (dev convenience) */}
        <TouchableOpacity style={styles.replayBtn} onPress={handleReplay}>
          <Text style={styles.replayText}>↺ Replay Animation</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
    alignItems: "center",
    gap: 28,
  },
  header: {
    alignItems: "center",
    paddingTop: 20,
    gap: 4,
  },
  brand: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 4,
    color: COLORS.muted,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.text,
    opacity: 0.6,
  },
  scoreSection: {
    width: "100%",
    alignItems: "center",
    marginTop: 8,
  },
  comboSection: {
    alignItems: "center",
  },
  rankSection: {
    width: "100%",
  },
  shareSection: {
    width: "100%",
  },
  replayBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "rgba(139,139,168,0.25)",
    borderRadius: 50,
    marginTop: 4,
  },
  replayText: {
    fontSize: 13,
    color: COLORS.muted,
  },
});
