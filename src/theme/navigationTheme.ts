import { DefaultTheme, type Theme } from '@react-navigation/native';

const fonts: Theme['fonts'] = {
  regular: { fontFamily: 'Lato_400Regular', fontWeight: 'normal' },
  medium: { fontFamily: 'Lato_700Bold', fontWeight: 'normal' },
  bold: { fontFamily: 'Lato_700Bold', fontWeight: 'normal' },
  heavy: { fontFamily: 'Lato_700Bold', fontWeight: 'normal' },
};

export function createNavigationTheme(
  dark: boolean,
  colors: {
    primary: string;
    background: string;
    surface: string;
    text: string;
    border: string;
    secondary: string;
  },
): Theme {
  return {
    ...DefaultTheme,
    dark,
    colors: {
      ...DefaultTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.secondary,
    },
    fonts,
  };
}
