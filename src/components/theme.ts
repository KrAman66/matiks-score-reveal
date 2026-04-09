/**
 * theme.ts — Design tokens for Matiks Score Reveal
 */
export const COLORS = {
  bg: "#0A0A14",
  surface: "#12121F",
  card: "#1A1A2E",
  accent: "#A855F7",
  accentDark: "#7C3AED",
  gold: "#F59E0B",
  fire: "#FF4500",
  fire2: "#FF8C00",
  text: "#F8F8FF",
  muted: "#8B8BA8",
  green: "#10B981",
  rankBlue: "#3B82F6",
  white: "#FFFFFF",
};

export const FONTS = {
  displayBold: "System", // Replace with 'Syne-Bold' after loading via expo-font
  body: "System",
  mono: "Courier",
};

export const SPRING_CONFIGS = {
  /** Snappy entrance — strong overshoot */
  bouncy: {
    damping: 8,
    stiffness: 180,
    mass: 0.7,
    overshootClamping: false,
  },
  /** Smooth slide-in */
  smooth: {
    damping: 18,
    stiffness: 150,
    mass: 0.8,
  },
  /** Press response — very fast settle */
  press: {
    damping: 8,
    stiffness: 300,
    mass: 0.4,
  },
} as const;
