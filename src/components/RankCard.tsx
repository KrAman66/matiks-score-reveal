/**
 * RankCard.tsx
 * Player rank reveal — slides up from below fold + fades in.
 * Driven entirely by Reanimated 3 shared values from parent.
 */
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import type { SharedValue } from "react-native-reanimated";
import { COLORS, FONTS } from "./theme";

interface RankCardProps {
  rankTranslateY: SharedValue<number>;
  rankOpacity: SharedValue<number>;
  rank?: number;
  totalPlayers?: number;
}

const MEDAL_EMOJI: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

export function RankCard({
  rankTranslateY,
  rankOpacity,
  rank = 3,
  totalPlayers = 1200,
}: RankCardProps) {
  const cardStyle = useAnimatedStyle(() => ({
    opacity: rankOpacity.value,
    transform: [{ translateY: rankTranslateY.value }],
  }));

  const medal = MEDAL_EMOJI[rank] ?? "🏅";
  const suffix =
    rank === 1 ? "st" : rank === 2 ? "nd" : rank === 3 ? "rd" : "th";

  return (
    <Animated.View style={[styles.card, cardStyle]}>
      <View style={styles.left}>
        <Text style={styles.label}>YOUR RANK</Text>
        <View style={styles.rankRow}>
          <Text style={styles.hash}>#</Text>
          <Text style={styles.rankNum}>{rank}</Text>
        </View>
        <Text style={styles.sub}>
          of {totalPlayers.toLocaleString()} players
        </Text>
      </View>
      <View style={styles.right}>
        <View style={styles.medalWrap}>
          <Text style={styles.medal}>{medal}</Text>
        </View>
        <Text style={styles.placement}>
          {rank}
          {suffix} place
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(26, 26, 46, 0.9)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(59, 130, 246, 0.25)",
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  left: {
    gap: 4,
  },
  label: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    letterSpacing: 2.5,
    color: COLORS.muted,
  },
  rankRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 2,
  },
  hash: {
    fontFamily: FONTS.displayBold,
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.rankBlue,
    lineHeight: 46,
  },
  rankNum: {
    fontFamily: FONTS.displayBold,
    fontSize: 48,
    fontWeight: "800",
    color: COLORS.rankBlue,
    lineHeight: 52,
    includeFontPadding: false,
  },
  sub: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
  },
  right: {
    alignItems: "center",
    gap: 6,
  },
  medalWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(59, 130, 246, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  medal: {
    fontSize: 28,
  },
  placement: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.rankBlue,
    fontWeight: "600",
  },
});
