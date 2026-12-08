import React from "react";
import { View } from "react-native";
import { ExpenseList } from "../components/ExpenseList";
import { useSettings } from "../features/settings/SettingsProvider";
import type { Expense } from "../features/expenses/types";

const ExpensesScreen = ({ navigation }: any) => {
    const { settings } = useSettings();
    const isDark = settings.darkModeEnabled;

    return (
        <View
            className={`flex-1 px-4 pt-4 ${
                isDark ? "bg-slate-900" : "bg-gray-50"
            }`}
        >
            <ExpenseList
                onExpensePress={(expense: Expense) =>
                    navigation.navigate("DetalleGasto", { expenseId: expense.id })
                }
            />
        </View>
    );
};

export default ExpensesScreen;
