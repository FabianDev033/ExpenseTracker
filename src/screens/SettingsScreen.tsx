import React from 'react';
import { ActivityIndicator, Switch, Text, View } from 'react-native';

import { useSettings } from '../features/settings/SettingsProvider';

const SettingsScreen = () => {
    const {
        settings,
        isLoaded,
        setNotificationsEnabled,
        setDarkModeEnabled,
    } = useSettings();

    const isDark = settings.darkModeEnabled;

    if (!isLoaded) {
        return (
            <View
                className={`flex-1 items-center justify-center ${
                    isDark ? 'bg-slate-900' : 'bg-white'
                }`}
            >
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <View
            className={`flex-1 gap-6 px-6 pt-8 ${
                isDark ? 'bg-slate-900' : 'bg-white'
            }`}
        >
            <Text
                className={`font-lato-bold text-2xl ${
                    isDark ? 'text-indigo-400' : 'text-primary'
                }`}
            >
                Ajustes
            </Text>

            <View
                className={`gap-4 rounded-2xl border p-5 ${
                    isDark
                        ? 'border-slate-700 bg-slate-800'
                        : 'border-gray-100 bg-gray-50'
                }`}
            >
                <Text
                    className={`font-lato-bold text-lg ${
                        isDark ? 'text-slate-100' : 'text-gray-800'
                    }`}
                >
                    Preferencias
                </Text>

                <View className="flex-row items-center justify-between gap-4">
                    <View className="flex-1">
                        <Text
                            className={`text-base font-medium ${
                                isDark ? 'text-slate-100' : 'text-gray-800'
                            }`}
                        >
                            Notificaciones
                        </Text>
                        <Text
                            className={`text-sm ${
                                isDark ? 'text-slate-400' : 'text-gray-500'
                            }`}
                        >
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
                        <Text
                            className={`text-base font-medium ${
                                isDark ? 'text-slate-100' : 'text-gray-800'
                            }`}
                        >
                            Modo oscuro
                        </Text>
                        <Text
                            className={`text-sm ${
                                isDark ? 'text-slate-400' : 'text-gray-500'
                            }`}
                        >
                            {isDark
                                ? 'Tema oscuro activado en la app.'
                                : 'Tema claro activado en la app.'}
                        </Text>
                    </View>
                    <Switch
                        accessibilityLabel="Modo oscuro"
                        value={settings.darkModeEnabled}
                        onValueChange={setDarkModeEnabled}
                    />
                </View>
            </View>

            <Text
                className={`text-sm ${
                    isDark ? 'text-slate-400' : 'text-gray-500'
                }`}
            >
                Estas opciones se guardan en el almacenamiento local del dispositivo
                (AsyncStorage) y se conservan al cerrar y volver a abrir la app.
            </Text>
        </View>
    );
};

export default SettingsScreen;
