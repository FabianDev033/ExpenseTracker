import { useUnstableNativeVariable } from 'nativewind';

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

type ThemeColorName = keyof typeof colorVariables;
type ThemeColors = Record<ThemeColorName, string>;

function normalizeColor(value: unknown) {
  const parts = Array.isArray(value)
    ? value.flat(Infinity).filter(
        (part): part is string | number =>
          typeof part === 'string' || typeof part === 'number',
      )
    : typeof value === 'string' || typeof value === 'number'
      ? [value]
      : [];
  const channels = parts.map(String).join(' ').trim();

  if (!channels) return '';
  return /^\d+\s+\d+\s+\d+$/.test(channels) ? `rgb(${channels})` : channels;
}

/** Reads the active CSS palette for native props that cannot use className. */
export function useThemeColors(): ThemeColors {
  const nativePrimary = useUnstableNativeVariable(colorVariables.primary);
  const nativeOnPrimary = useUnstableNativeVariable(colorVariables.onPrimary);
  const nativeSecondary = useUnstableNativeVariable(colorVariables.secondary);
  const nativeDanger = useUnstableNativeVariable(colorVariables.danger);
  const nativeBackground = useUnstableNativeVariable(colorVariables.background);
  const nativeSurface = useUnstableNativeVariable(colorVariables.surface);
  const nativeText = useUnstableNativeVariable(colorVariables.text);
  const nativeTextStrong = useUnstableNativeVariable(colorVariables.textStrong);
  const nativeTextSecondary = useUnstableNativeVariable(colorVariables.textSecondary);
  const nativeBorder = useUnstableNativeVariable(colorVariables.border);
  const nativePlaceholder = useUnstableNativeVariable(colorVariables.placeholder);
  return {
    primary: normalizeColor(nativePrimary),
    onPrimary: normalizeColor(nativeOnPrimary),
    secondary: normalizeColor(nativeSecondary),
    danger: normalizeColor(nativeDanger),
    background: normalizeColor(nativeBackground),
    surface: normalizeColor(nativeSurface),
    text: normalizeColor(nativeText),
    textStrong: normalizeColor(nativeTextStrong),
    textSecondary: normalizeColor(nativeTextSecondary),
    border: normalizeColor(nativeBorder),
    placeholder: normalizeColor(nativePlaceholder),
  };
}
