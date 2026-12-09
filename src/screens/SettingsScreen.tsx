import React from 'react';
import { ActivityIndicator, Switch, Text, View } from 'react-native';

import { useSettings } from '../features/settings/SettingsProvider';

const SettingsScreen = () => {
  const { settings, isLoaded, setNotificationsEnabled, setDarkModeEnabled } = useSettings();

  const isDark = settings.darkModeEnabled;

  if (!isLoaded) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1 gap-6 bg-background px-6 pt-8">
      <Text className="font-lato-bold text-2xl text-primary">Ajustes</Text>

      <View className="gap-4 rounded-2xl border border-border-muted bg-surface-muted p-5">
        <Text className="font-lato-bold text-lg text-text-strong">Preferencias</Text>

        <View className="flex-row items-center justify-between gap-4">
          <View className="flex-1">
            <Text className="text-base font-medium text-text-strong">Notificaciones</Text>
            <Text className="text-sm text-text-secondary">
              {settings.notificationsEnabled
                ? 'Activadas · preferencia guardada en este dispositivo.'
                : 'Desactivadas · recordaremos esta preferencia.'}
            </Text>
          </View>
          <Switch
            accessibilityLabel="Notificaciones"
            value={settings.notificationsEnabled}
            onValueChange={setNotificationsEnabled}
          />
        </View>

        <View className="flex-row items-center justify-between gap-4">
          <View className="flex-1">
            <Text className="text-base font-medium text-text-strong">Modo oscuro</Text>
            <Text className="text-sm text-text-secondary">
              {isDark ? 'Tema oscuro activado en la app.' : 'Tema claro activado en la app.'}
            </Text>
          </View>
          <Switch
            accessibilityLabel="Modo oscuro"
            value={settings.darkModeEnabled}
            onValueChange={setDarkModeEnabled}
          />
        </View>
      </View>

      <Text className="text-sm text-text-secondary">
        Estas opciones se guardan en el almacenamiento local del dispositivo (AsyncStorage) y se
        conservan al cerrar y volver a abrir la app.
      </Text>
    </View>
  );
};

export default SettingsScreen;
