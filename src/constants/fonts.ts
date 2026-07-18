import { Platform } from "react-native";

export const FONTS = {
  monospace: Platform.OS === "ios" ? "Courier" : "monospace",
  regular: Platform.OS === "ios" ? "System" : "sans-serif",
} as const;

export default FONTS;
