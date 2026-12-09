import './global.css';
import { useEffect } from 'react';
import { useFonts } from 'expo-font';
import { Lato_400Regular, Lato_700Bold } from '@expo-google-fonts/lato';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import RootStack from './src/navigation/RootStack';
import { createNavigationTheme } from './src/theme/navigationTheme';
import { useThemeColors } from './src/hooks/useThemeColors';
import { ExpensesProvider } from './src/features/expenses/ExpenseProvider';
import { SettingsProvider, useSettings } from './src/features/settings/SettingsProvider';

SplashScreen.preventAutoHideAsync();

function AppNavigation() {
  const { settings } = useSettings();
  const isDark = settings.darkModeEnabled;
  const colors = useThemeColors();

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationContainer
        theme={createNavigationTheme(isDark, {
          primary: colors.primary,
          background: colors.background,
          surface: colors.surface,
          text: colors.textStrong,
          border: colors.border,
          secondary: colors.secondary,
        })}
      >
        <RootStack />
      </NavigationContainer>
    </>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ Lato_400Regular, Lato_700Bold });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <ExpensesProvider>
      <SettingsProvider>
        <AppNavigation />
      </SettingsProvider>
    </ExpensesProvider>
  );
}
