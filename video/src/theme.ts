// theme.ts — single source of truth for every Remotion project.
// NEVER inline colors, easings, or spring configs in components.
import { Easing } from "remotion";

export const theme = {
  colors: {
    bg: "#070713",
    bgAlt: "#0B0620",
    primary: "#7C3AED",
    accent: "#22D3EE",
    pink: "#EC4899",
    text: "#F4F4F5",
    textDim: "#B8B8C7",
    glow: "rgba(124, 58, 237, 0.45)",
  },
  fonts: {
    display: "Montserrat",
    body: "Montserrat",
    mono: "Montserrat",
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
  },
} as const;
