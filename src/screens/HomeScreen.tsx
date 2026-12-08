import React, { useCallback } from "react";
import { View, Text } from "react-native";
import { useIsFocused } from "@react-navigation/native";

import AppButton from "../components/AppButton";
import { useSettings } from "../features/settings/SettingsProvider";
import { useMotionToNewExpense } from "../hooks/useMotionToNewExpense";

const HomeScreen = ({ navigation }: any) => {
  const isFocused = useIsFocused();
  const { settings } = useSettings();
  const isDark = settings.darkModeEnabled;

  const handleOpenNewExpense = useCallback(() => {
    navigation.navigate("NuevoGasto");
  }, [navigation]);

  const { isAvailable: isSensorAvailable } = useMotionToNewExpense({
    enabled: isFocused,
    onTrigger: handleOpenNewExpense,
  });

  return (
    <View
      className={`flex-1 items-center justify-center gap-8 px-6 ${
        isDark ? "bg-slate-900" : "bg-white"
      }`}
    >
      <View className="min-h-48 items-center justify-center gap-4 my-auto">
        <Text
          className={`text-center font-lato text-[2.5rem] ${
            isDark ? "text-indigo-400" : "text-primary"
          }`}
        >
          Bienvenido a Expense Tracker
        </Text>
        <Text
          className={`text-center font-lato text-lg ${
            isDark ? "text-slate-300" : "text-black/80"
          }`}
        >
          Llevá un registro de tus gastos personales de forma simple y
          organizada.
        </Text>
        <Text
          className={`text-center font-lato text-lg ${
            isDark ? "text-slate-300" : "text-black/80"
          }`}
        >
          Controlá tus finanzas y descubrí en qué gastás tu dinero.
        </Text>
      </View>

      <View className="min-h-32 items-center gap-4 pt-6 my-auto">
        <AppButton
          title="Cargar nuevo gasto"
          onPress={handleOpenNewExpense}
        />

        {isSensorAvailable === true ? (
          <View
            className={`rounded-xl border px-4 py-2.5 ${
              isDark
                ? "border-indigo-800 bg-slate-800"
                : "border-indigo-100 bg-indigo-50"
            }`}
          >
            <Text
              className={`text-center font-lato text-sm ${
                isDark ? "text-indigo-300" : "text-primary"
              }`}
            >
              📱 Atajo activo: incliná el teléfono de costado (horizontal) para
              abrir Nuevo gasto.
            </Text>
          </View>
        ) : isSensorAvailable === false ? (
          <View
            className={`rounded-xl border px-4 py-2.5 ${
              isDark
                ? "border-slate-700 bg-slate-800"
                : "border-gray-200 bg-gray-50"
            }`}
          >
            <Text
              className={`text-center font-lato text-xs ${
                isDark ? "text-slate-400" : "text-gray-500"
              }`}
            >
              Sensor de movimiento no disponible en este dispositivo. Usá el
              botón superior para registrar un gasto.
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
};

export default HomeScreen;
