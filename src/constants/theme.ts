import { StyleSheet } from "react-native";
import C from "./colors";

export const ss = StyleSheet.create({
  input: {
    backgroundColor: C.surface,
    borderColor: C.borderMed,
    borderWidth: 1,
    borderRadius: 12,
    color: C.text,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 15,
    width: "100%",
  },
  primaryBtn: {
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 28,
    elevation: 6,
  },
  primaryBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  secondaryBtn: {
    backgroundColor: "transparent",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: C.borderMed,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  secondaryBtnText: {
    color: C.text,
    fontSize: 16,
    fontWeight: "600",
  },
  label: {
    color: C.textSub,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
});

export default ss;
