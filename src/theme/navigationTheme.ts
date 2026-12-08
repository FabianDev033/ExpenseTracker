import { DarkTheme, DefaultTheme, type Theme } from "@react-navigation/native";

// Native navigation needs concrete colors; keep these aligned with global.css.
export const palette = {
  primary: "#4F46E5",
  primaryDark: "#818CF8",
  secondary: "#0F766E",
  danger: "#DC2626",
  white: "#F8FAFC",
  black: "#0F172A",
  darkBg: "#0F172A",
  darkCard: "#1E293B",
  darkBorder: "rgba(148, 163, 184, 0.22)",
} as const;

const fonts: Theme["fonts"] = {
  regular: { fontFamily: "Lato_400Regular", fontWeight: "normal" },
  medium: { fontFamily: "Lato_700Bold", fontWeight: "normal" },
  bold: { fontFamily: "Lato_700Bold", fontWeight: "normal" },
  heavy: { fontFamily: "Lato_700Bold", fontWeight: "normal" },
};

export const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: palette.primary,
    background: palette.white,
    card: palette.white,
    text: palette.black,
    border: "rgba(15, 23, 42, 0.12)",
    notification: palette.secondary,
  },
  fonts,
};

export const darkNavigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: palette.primaryDark,
    background: palette.darkBg,
    card: palette.darkCard,
    text: palette.white,
    border: palette.darkBorder,
    notification: palette.secondary,
  },
  fonts,
};
