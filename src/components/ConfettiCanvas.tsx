/**
 * ConfettiCanvas.tsx
 * BONUS: Confetti particle burst using @shopify/react-native-skia.
 * Each particle has randomized trajectory, rotation, color, and fade-out.
 * All drawing happens on the RN Skia render thread.
 */
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, StyleSheet } from "react-native";
import {
  Canvas,
  Group,
  Rect,
  Circle,
  useClock,
  vec,
  Color,
} from "@shopify/react-native-skia";
import type { SharedValue } from "react-native-reanimated";

const { width: W, height: H } = Dimensions.get("window");

const PARTICLE_COLORS: Color[] = [
  "#A855F7",
  "#7C3AED",
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#EC4899",
  "#F97316",
  "#FACC15",
  "#6EE7B7",
  "#FCA5A5",
  "#93C5FD",
];

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  rotation: number;
  rotationSpeed: number;
  color: Color;
  size: number;
  isRect: boolean;
  life: number;
  decay: number;
}

function makeParticle(id: number, originX: number, originY: number): Particle {
  const angle = Math.random() * Math.PI * 2;
  const speed = 4 + Math.random() * 10;
  return {
    id,
    x: originX,
    y: originY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - 5,
    gravity: 0.2 + Math.random() * 0.1,
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 10,
    color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
    size: 4 + Math.random() * 6,
    isRect: Math.random() > 0.5,
    life: 1,
    decay: 0.008 + Math.random() * 0.012,
  };
}

interface ConfettiCanvasProps {
  /** When this ticks from 0 → 1, burst fires */
  triggerValue: SharedValue<number>;
  originX?: number;
  originY?: number;
  count?: number;
}

export function ConfettiCanvas({
  triggerValue,
  originX = W / 2,
  originY = H * 0.35,
  count = 120,
}: ConfettiCanvasProps) {
  const particles = useRef<Particle[]>([]);
  const prevTrigger = useRef(0);
  const prevTime = useRef(0);
  const [snapshot, setSnapshot] = useState<Particle[]>([]);

  useEffect(() => {
    let animationId: number;
    let lastTime = Date.now();

    const animate = () => {
      const now = Date.now();
      const dt = Math.min((now - lastTime) / 16.67, 3); // cap at 3 frames
      lastTime = now;

      // Check trigger
      if (triggerValue.value > 0.5 && prevTrigger.current < 0.5) {
        particles.current = Array.from({ length: count }, (_, i) =>
          makeParticle(i, originX, originY),
        );
      }
      prevTrigger.current = triggerValue.value;

      // Step each particle
      for (const p of particles.current) {
        if (p.life <= 0) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.vx *= 0.995;
        p.rotation += p.rotationSpeed * dt;
        p.life -= p.decay * dt;
      }

      setSnapshot(particles.current.map((p) => ({ ...p })));
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [triggerValue, originX, originY, count]);

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      {snapshot.map((p) => {
        if (p.life <= 0) return null;
        const alpha = Math.max(0, Math.min(1, p.life));
        const colorWithAlpha = p.color
          .toString()
          .replace(/^#/, "")
          .replace(
            /^([\da-f]{6})$/i,
            (m) =>
              m +
              Math.round(alpha * 255)
                .toString(16)
                .padStart(2, "0"),
          );

        return (
          <Group
            key={p.id}
            transform={[
              { translateX: p.x },
              { translateY: p.y },
              { rotate: (p.rotation * Math.PI) / 180 },
            ]}
          >
            {p.isRect ? (
              <Rect
                x={-p.size / 2}
                y={-p.size / 4}
                width={p.size}
                height={p.size / 2}
                color={`#${colorWithAlpha}`}
              />
            ) : (
              <Circle
                cx={0}
                cy={0}
                r={p.size / 2}
                color={`#${colorWithAlpha}`}
              />
            )}
          </Group>
        );
      })}
    </Canvas>
  );
}

export default ConfettiCanvas;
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
