import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { useExpense } from '../features/expenses/ExpenseProvider';
import { useSettings } from '../features/settings/SettingsProvider';
import { getReceiptThumbnail } from '../services/cloudinary';

type ExpenseDetailScreenProps = {
  route: { params?: { expenseId?: string } };
  navigation: { goBack: () => void; canGoBack?: () => boolean };
};

export default function ExpenseDetailScreen({
  route,
  navigation,
}: ExpenseDetailScreenProps) {
  const { expenses, deleteExpense } = useExpense();
  const { settings } = useSettings();
  const isDark = settings.darkModeEnabled;
  const [isDeleting, setIsDeleting] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const expense = expenses.find((item) => item.id === route.params?.expenseId);

  const safeGoBack = () => {
    if (!navigation.canGoBack || navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const confirmDelete = () => {
    if (!expense || isDeleting) return;

    Alert.alert(
      'Eliminar gasto',
      `¿Querés eliminar “${expense.name}”? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setIsDeleting(true);
              try {
                await deleteExpense(expense.id);
                safeGoBack();
              } catch {
                setIsDeleting(false);
                Alert.alert('No se pudo eliminar', 'Revisá tu conexión e intentá nuevamente.');
              }
            })();
          },
        },
      ],
      { cancelable: true },
    );
  };

  if (!expense) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 px-6">
        <Text className="mb-2 text-center font-lato-bold text-xl text-slate-900">
          Gasto no disponible
        </Text>
        <Text className="mb-6 text-center font-lato text-base text-slate-500">
          Puede que se haya eliminado desde otro dispositivo.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={safeGoBack}
          className="min-h-12 items-center justify-center rounded-xl bg-primary px-5 py-3"
        >
          <Text className="font-lato-bold text-base text-white">Volver a gastos</Text>
        </Pressable>
      </View>
    );
  }

  const formattedAmount = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(expense.amount);

  const detailReceiptUrl = expense.receiptUrl
    ? getReceiptThumbnail(expense.receiptUrl, 800)
    : null;

  return (
    <ScrollView
      className={`flex-1 ${isDark ? 'bg-slate-900' : 'bg-gray-50'}`}
      contentContainerClassName="px-5 pt-6 pb-10"
    >
      <View
        className={`rounded-2xl border p-5 shadow-sm ${
          isDark ? 'border-slate-700 bg-slate-800' : 'border-gray-100 bg-white'
        }`}
      >
        <Text className={`mb-2 font-lato text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Descripción
        </Text>
        <Text className={`mb-5 font-lato-bold text-2xl ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
          {expense.name}
        </Text>

        <Text className={`mb-2 font-lato text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Categoría
        </Text>
        <Text className={`mb-5 font-lato-bold text-base ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
          {expense.category}
        </Text>

        <Text className={`mb-2 font-lato text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Importe
        </Text>
        <Text className="font-lato-bold text-2xl text-rose-500">{formattedAmount}</Text>
      </View>

      <View
        className={`mt-5 rounded-2xl border p-5 shadow-sm ${
          isDark ? 'border-slate-700 bg-slate-800' : 'border-gray-100 bg-white'
        }`}
      >
        <Text className={`mb-3 font-lato text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Comprobante
        </Text>
        {detailReceiptUrl ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ver comprobante en pantalla completa"
            onPress={() => setIsReceiptModalOpen(true)}
            className="active:opacity-90"
          >
            <Image
              source={{ uri: detailReceiptUrl }}
              className="h-64 w-full rounded-xl bg-gray-100"
              resizeMode="cover"
            />
            <Text className="mt-2 text-center font-lato text-xs text-primary">
              Tocá la imagen para verla completa
            </Text>
          </Pressable>
        ) : (
          <Text className="font-lato text-sm text-slate-400">
            Este gasto no tiene comprobante adjunto.
          </Text>
        )}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isDeleting }}
        disabled={isDeleting}
        onPress={confirmDelete}
        className="mt-6 min-h-12 flex-row items-center justify-center rounded-xl border border-red-200 bg-white px-5 py-3 active:opacity-80"
      >
        {isDeleting ? <ActivityIndicator color="#DC2626" /> : null}
        <Text className="ml-2 font-lato-bold text-base text-red-600">
          {isDeleting ? 'Eliminando…' : 'Eliminar gasto'}
        </Text>
      </Pressable>

      {expense.receiptUrl ? (
        <Modal
          visible={isReceiptModalOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setIsReceiptModalOpen(false)}
        >
          <View className="flex-1 bg-black/95 px-4 py-12 justify-between">
            <Pressable
              accessibilityRole="button"
              onPress={() => setIsReceiptModalOpen(false)}
              className="self-end rounded-xl bg-white/20 px-4 py-2 active:opacity-80"
            >
              <Text className="font-lato-bold text-base text-white">Cerrar</Text>
            </Pressable>
            <Image
              source={{ uri: expense.receiptUrl }}
              className="w-full flex-1 my-4"
              resizeMode="contain"
            />
          </View>
        </Modal>
      ) : null}
    </ScrollView>
  );
}
