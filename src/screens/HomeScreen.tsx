import React, { useCallback } from 'react';
import { View, Text } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

import AppButton from '../components/AppButton';
import { useMotionToNewExpense } from '../hooks/useMotionToNewExpense';

const HomeScreen = ({ navigation }: any) => {
  const isFocused = useIsFocused();

  const handleOpenNewExpense = useCallback(() => {
    navigation.navigate('NuevoGasto');
  }, [navigation]);

  const { isAvailable: isSensorAvailable } = useMotionToNewExpense({
    enabled: isFocused,
    onTrigger: handleOpenNewExpense,
  });

  return (
    <View className="flex-1 items-center justify-center gap-8 bg-background px-6">
      <View className="my-auto min-h-48 items-center justify-center gap-4">
        <Text className="text-center font-lato text-[2.5rem] text-primary">
          Bienvenido a Expense Tracker
        </Text>
        <Text className="text-center font-lato text-lg text-text">
          Llevá un registro de tus gastos personales de forma simple y organizada.
        </Text>
        <Text className="text-center font-lato text-lg text-text">
          Controlá tus finanzas y descubrí en qué gastás tu dinero.
        </Text>
      </View>

      <View className="my-auto min-h-32 items-center gap-4 pt-6">
        <AppButton title="Cargar nuevo gasto" onPress={handleOpenNewExpense} />

        {isSensorAvailable === true ? (
          <View className="rounded-xl border border-primary-border bg-primary-soft px-4 py-2.5">
            <Text className="text-center font-lato text-sm text-primary-strong">
              📱 Atajo activo: incliná el teléfono de costado (horizontal) para abrir Nuevo gasto.
            </Text>
          </View>
        ) : isSensorAvailable === false ? (
          <View className="rounded-xl border border-border bg-surface-muted px-4 py-2.5">
            <Text className="text-center font-lato text-xs text-text-secondary">
              Sensor de movimiento no disponible en este dispositivo. Usá el botón superior para
              registrar un gasto.
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
};

export default HomeScreen;
