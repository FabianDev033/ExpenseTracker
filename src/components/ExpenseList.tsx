import React from "react";
import { ActivityIndicator, FlatList, Image, Pressable, Text, View } from "react-native";

import { useExpense } from "../features/expenses/ExpenseProvider";
import { useSettings } from "../features/settings/SettingsProvider";
import type { Expense } from "../features/expenses/types";
import { getReceiptThumbnail } from "../services/cloudinary";

function ExpenseItem({
    item,
    isDark,
    onPress,
}: {
    item: Expense;
    isDark: boolean;
    onPress: (expense: Expense) => void;
}) {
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
            className={`flex-row justify-between items-center p-4 mb-3 rounded-2xl border shadow-sm active:opacity-80 ${
                isDark
                    ? "bg-slate-800 border-slate-700"
                    : "bg-white border-gray-100"
            }`}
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
                    <Text
                        className={`text-base font-medium ${
                            isDark ? "text-slate-100" : "text-gray-800"
                        }`}
                    >
                        {item.name}
                    </Text>
                    <Text
                        className={`text-sm ${
                            isDark ? "text-slate-400" : "text-gray-400"
                        }`}
                    >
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
    const { settings } = useSettings();
    const isDark = settings.darkModeEnabled;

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
            renderItem={({ item }) => (
                <ExpenseItem item={item} isDark={isDark} onPress={onExpensePress} />
            )}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
                <Text
                    className={`text-center mt-8 ${
                        isDark ? "text-slate-400" : "text-gray-400"
                    }`}
                >
                    No hay gastos registrados
                </Text>
            }
        />
    );
}
