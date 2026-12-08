import React, { useCallback } from "react";
import { View, Text } from "react-native";
import { useIsFocused } from "@react-navigation/native";

import AppButton from "../components/AppButton";
import { useShakeToNewExpense } from "../hooks/useShakeToNewExpense";

const HomeScreen = ({ navigation }: any) => {
  const isFocused = useIsFocused();

  const handleOpenNewExpense = useCallback(() => {
    navigation.navigate("NuevoGasto");
  }, [navigation]);

  const { isAvailable: isShakeAvailable } = useShakeToNewExpense({
    enabled: isFocused,
    onShake: handleOpenNewExpense,
  });

  return (
    <View className="flex-1 items-center justify-center gap-8 bg-white px-6">
      <View className="min-h-48 items-center justify-center gap-4 my-auto">
        <Text className="text-center font-lato text-[2.5rem] text-primary">
          Bienvenido a Expense Tracker
        </Text>
        <Text className="text-center font-lato text-lg text-black/80">
          Llevá un registro de tus gastos personales de forma simple y
          organizada.
        </Text>
        <Text className="text-center font-lato text-lg text-black/80">
          Controlá tus finanzas y descubrí en qué gastás tu dinero.
        </Text>
      </View>

      <View className="min-h-32 items-center gap-4 pt-6 my-auto">
        <AppButton
          title="Cargar nuevo gasto"
          onPress={handleOpenNewExpense}
        />

        {isShakeAvailable === true ? (
          <View className="rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-2.5">
            <Text className="text-center font-lato text-sm text-primary">
              📱 Atajo activo: agitá el teléfono para abrir Nuevo gasto.
            </Text>
          </View>
        ) : isShakeAvailable === false ? (
          <View className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5">
            <Text className="text-center font-lato text-xs text-gray-500">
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
