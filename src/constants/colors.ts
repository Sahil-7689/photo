export const C = {
  bg: "#080D1E",
  surface: "#0F1629",
  card: "#141929",
  cardElev: "#1a2235",
  border: "rgba(255,255,255,0.07)",
  borderMed: "rgba(255,255,255,0.12)",
  primary: "#7C3AED",
  primaryLight: "#9461F7",
  primaryGlow: "rgba(124,58,237,0.3)",
  accent: "#F59E0B",
  text: "#F1F5F9",
  textSub: "#94A3B8",
  textMuted: "#64748B",
  success: "#10B981",
  error: "#EF4444",
} as const;

export type ColorType = typeof C;
export default C;
