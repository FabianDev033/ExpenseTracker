import React from "react";
import { ActivityIndicator, FlatList, Image, Pressable, Text, View } from "react-native";

import { useExpense } from "../features/expenses/ExpenseProvider";
import type { Expense } from "../features/expenses/types";
import { getReceiptThumbnail } from "../services/cloudinary";

function ExpenseItem({ item, onPress }: { item: Expense; onPress: (expense: Expense) => void }) {
    const formattedAmount = new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0,
    }).format(item.amount);

    const thumbnailUrl = item.receiptUrl
        ? getReceiptThumbnail(item.receiptUrl, 200)
        : null;

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Ver detalle de ${item.name}`}
            onPress={() => onPress(item)}
            className="flex-row justify-between items-center bg-white p-4 mb-3 rounded-2xl border border-gray-100 shadow-sm active:opacity-80"
        >
            <View className="flex-row items-center flex-1 pr-3 gap-3">
                {thumbnailUrl ? (
                    <Image
                        source={{ uri: thumbnailUrl }}
                        className="h-12 w-12 rounded-xl bg-gray-100"
                        resizeMode="cover"
                    />
                ) : null}
                <View className="flex-1">
                    <Text className="text-base font-medium text-gray-800">{item.name}</Text>
                    <Text className="text-sm text-gray-400">
                        {item.category}
                        {thumbnailUrl ? " · 📎 Comprobante" : ""}
                    </Text>
                </View>
            </View>

            <Text className="text-base font-bold text-rose-500">
                - {formattedAmount}
            </Text>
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
                <Text className="text-center text-gray-400 mt-8">
                    No hay gastos registrados
                </Text>
            }
        />
    );
}
