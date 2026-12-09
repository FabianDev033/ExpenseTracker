import React from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, Text, View } from 'react-native';

import { useExpense } from '../features/expenses/ExpenseProvider';
import type { Expense } from '../features/expenses/types';
import { getReceiptThumbnail } from '../services/cloudinary';

function ExpenseItem({ item, onPress }: { item: Expense; onPress: (expense: Expense) => void }) {
  const formattedAmount = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(item.amount);

  const thumbnailUrl = item.receiptUrl ? getReceiptThumbnail(item.receiptUrl, 200) : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ver detalle de ${item.name}`}
      onPress={() => onPress(item)}
      className="mb-3 flex-row items-center justify-between rounded-2xl border border-border-muted bg-surface p-4 shadow-sm active:opacity-80"
    >
      <View className="flex-1 flex-row items-center gap-3 pr-3">
        {thumbnailUrl ? (
          <Image
            source={{ uri: thumbnailUrl }}
            className="h-12 w-12 rounded-xl bg-surface-muted"
            resizeMode="cover"
          />
        ) : null}
        <View className="flex-1">
          <Text className="text-base font-medium text-text-strong">{item.name}</Text>
          <Text className="text-sm text-text-muted">
            {item.category}
            {thumbnailUrl ? ' · 📎 Comprobante' : ''}
          </Text>
        </View>
      </View>

      <Text className="text-base font-bold text-expense">- {formattedAmount}</Text>
    </Pressable>
  );
}

export function ExpenseList({ onExpensePress }: { onExpensePress: (expense: Expense) => void }) {
  const { expenses, isLoaded } = useExpense();

  if (!isLoaded) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <FlatList
      data={expenses}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <ExpenseItem item={item} onPress={onExpensePress} />}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={
        <Text className="mt-8 text-center text-text-muted">No hay gastos registrados</Text>
      }
    />
  );
}
