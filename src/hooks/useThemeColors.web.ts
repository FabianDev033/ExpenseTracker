import { useColorScheme } from 'nativewind';

const colorVariables = {
  primary: '--color-primary',
  onPrimary: '--color-on-primary',
  secondary: '--color-secondary',
  danger: '--color-danger',
  background: '--color-background',
  surface: '--color-surface',
  text: '--color-text',
  textStrong: '--color-text-strong',
  textSecondary: '--color-text-secondary',
  border: '--color-border',
  placeholder: '--color-placeholder',
} as const;

type ThemeColors = Record<keyof typeof colorVariables, string>;

function readThemeColors(): ThemeColors {
  const styles = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    Object.entries(colorVariables).map(([name, variable]) => {
      const channels = styles.getPropertyValue(variable).trim();
      return [name, /^\d+\s+\d+\s+\d+$/.test(channels) ? `rgb(${channels})` : channels];
    }),
  ) as ThemeColors;
}

/** Reads the active CSS palette for native props that cannot use className. */
export function useThemeColors(): ThemeColors {
  useColorScheme(); // Re-render after NativeWind changes the root theme class.
  return readThemeColors();
}
