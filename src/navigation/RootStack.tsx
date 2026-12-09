import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '@react-navigation/native';

import TabNavigator from './TabNavigator';
import NewExpenseModal from '../screens/NewExpenseModal';
import ExpenseDetailScreen from '../screens/ExpenseDetailScreen';
import { useThemeColors } from '../hooks/useThemeColors';

const Stack = createNativeStackNavigator();

export default function RootStack() {
  const { colors } = useTheme();
  const themeColors = useThemeColors();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: themeColors.onPrimary,
        headerTitleStyle: { fontFamily: 'Lato_700Bold', fontWeight: 'normal' },
      }}
    >
      <Stack.Screen name="MainTabs" component={TabNavigator} options={{ headerShown: false }} />

      <Stack.Screen
        name="DetalleGasto"
        component={ExpenseDetailScreen}
        options={{ title: 'Detalle de Transacción' }}
      />

      <Stack.Screen
        name="NuevoGasto"
        component={NewExpenseModal}
        options={{
          presentation: 'modal',
          title: 'Registrar Nuevo Gasto',
        }}
      />
    </Stack.Navigator>
  );
}
