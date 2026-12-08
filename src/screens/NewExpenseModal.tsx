import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";
import {
    type NavigationProp,
    type ParamListBase,
    useNavigation,
} from "@react-navigation/native";

import AppButton from "../components/AppButton";
import { useExpense } from "../features/expenses/ExpenseProvider";
import { useSettings } from "../features/settings/SettingsProvider";
import { useReceiptPicker } from "../hooks/useReceiptPicker";
import { uploadReceipt } from "../services/cloudinary";
import { formatFileSize } from "../services/receiptImage";

const NewExpenseModal = () => {
    const [name, setName] = useState("");
    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const { addExpense } = useExpense();
    const { settings } = useSettings();
    const isDark = settings.darkModeEnabled;
    const {
        receipt,
        isProcessing,
        pickerError,
        takePhoto,
        pickFromGallery,
        clearReceipt,
        clearError,
    } = useReceiptPicker();
    const navigation = useNavigation<NavigationProp<ParamListBase>>();

    const saveExpenseAndClose = (
        trimmedName: string,
        parsedAmount: number,
        trimmedCategory: string,
        receiptUrl: string | null,
    ) => {
        addExpense({
            id: Date.now().toString(),
            name: trimmedName,
            amount: parsedAmount,
            category: trimmedCategory,
            receiptUrl,
        });

        setName("");
        setAmount("");
        setCategory("");
        clearReceipt();
        setError(null);
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.navigate("MainTabs");
        }
    };

    const handleSave = async () => {
        if (isProcessing || isUploading) return;

        const trimmedName = name.trim();
        const trimmedCategory = category.trim();
        const parsedAmount = Number(amount.trim().replace(",", "."));

        if (!trimmedName || !trimmedCategory) {
            setError("Completá el nombre y la categoría del gasto.");
            return;
        }

        if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
            setError("Ingresá un monto mayor a cero.");
            return;
        }

        // Sin comprobante: se guarda de inmediato (Optimistic UI de Firestore).
        if (!receipt) {
            clearError();
            saveExpenseAndClose(trimmedName, parsedAmount, trimmedCategory, null);
            return;
        }

        // Con comprobante: Cloudinary requiere conexión antes de guardar en Firestore.
        setIsUploading(true);
        setError(null);
        try {
            const secureUrl = await uploadReceipt({
                uri: receipt.uri,
                mimeType: receipt.mimeType,
                fileName: receipt.fileName,
            });
            saveExpenseAndClose(trimmedName, parsedAmount, trimmedCategory, secureUrl);
        } catch (uploadError) {
            const message =
                uploadError instanceof Error
                    ? uploadError.message
                    : "Revisá tu conexión a internet e intentá nuevamente.";

            Alert.alert(
                "No se pudo subir el comprobante",
                `${message}\n\nPodés reintentar o guardar el gasto sin comprobante.`,
                [
                    { text: "Cancelar", style: "cancel" },
                    {
                        text: "Guardar sin foto",
                        onPress: () => {
                            saveExpenseAndClose(
                                trimmedName,
                                parsedAmount,
                                trimmedCategory,
                                null,
                            );
                        },
                    },
                    {
                        text: "Reintentar",
                        onPress: () => {
                            void handleSave();
                        },
                    },
                ],
            );
        } finally {
            setIsUploading(false);
        }
    };

    const isBusy = isProcessing || isUploading;

    return (
        <ScrollView
            className={`flex-1 ${isDark ? "bg-slate-900" : "bg-white"}`}
            contentContainerClassName="gap-4 p-6 pb-10"
            keyboardShouldPersistTaps="handled"
        >
            <Text
                className={`text-xl font-bold ${
                    isDark ? "text-indigo-400" : "text-primary"
                }`}
            >
                Nuevo gasto
            </Text>

            <View className="gap-2">
                <Text
                    className={`text-base font-medium ${
                        isDark ? "text-slate-200" : "text-gray-800"
                    }`}
                >
                    Nombre del gasto
                </Text>
                <TextInput
                    editable={!isUploading}
                    value={name}
                    onChangeText={(value) => {
                        setName(value);
                        setError(null);
                        clearError();
                    }}
                    placeholder="Ej. Supermercado"
                    placeholderTextColor={isDark ? "#94A3B8" : "#9CA3AF"}
                    className={`rounded-xl border p-3 ${
                        isDark
                            ? "border-slate-700 bg-slate-800 text-slate-100"
                            : "border-gray-300 bg-white text-gray-900"
                    }`}
                />
            </View>

            <View className="gap-2">
                <Text
                    className={`text-base font-medium ${
                        isDark ? "text-slate-200" : "text-gray-800"
                    }`}
                >
                    Monto
                </Text>
                <TextInput
                    editable={!isUploading}
                    value={amount}
                    onChangeText={(value) => {
                        setAmount(value);
                        setError(null);
                    }}
                    placeholder="Ej. 25000"
                    placeholderTextColor={isDark ? "#94A3B8" : "#9CA3AF"}
                    keyboardType="numeric"
                    className={`rounded-xl border p-3 ${
                        isDark
                            ? "border-slate-700 bg-slate-800 text-slate-100"
                            : "border-gray-300 bg-white text-gray-900"
                    }`}
                />
            </View>

            <View className="gap-2">
                <Text
                    className={`text-base font-medium ${
                        isDark ? "text-slate-200" : "text-gray-800"
                    }`}
                >
                    Categoría
                </Text>
                <TextInput
                    editable={!isUploading}
                    value={category}
                    onChangeText={(value) => {
                        setCategory(value);
                        setError(null);
                    }}
                    placeholder="Ej. Alimentación"
                    placeholderTextColor={isDark ? "#94A3B8" : "#9CA3AF"}
                    className={`rounded-xl border p-3 ${
                        isDark
                            ? "border-slate-700 bg-slate-800 text-slate-100"
                            : "border-gray-300 bg-white text-gray-900"
                    }`}
                />
            </View>

            <View className="gap-2">
                <Text
                    className={`text-base font-medium ${
                        isDark ? "text-slate-200" : "text-gray-800"
                    }`}
                >
                    Comprobante (opcional)
                </Text>

                {isProcessing ? (
                    <View className="items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-6">
                        <ActivityIndicator size="small" />
                        <Text className="text-sm text-gray-600">
                            Optimizando comprobante…
                        </Text>
                    </View>
                ) : receipt ? (
                    <View className="gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3">
                        <Image
                            source={{ uri: receipt.uri }}
                            className="h-48 w-full rounded-xl bg-gray-200"
                            resizeMode="cover"
                        />
                        <Text className="text-xs text-gray-500">
                            {receipt.width}×{receipt.height} px · Original:{' '}
                            {formatFileSize(receipt.originalSizeBytes)} → Optimizada:{' '}
                            {formatFileSize(receipt.optimizedSizeBytes)}
                        </Text>
                        <View className="flex-row gap-2">
                            <Pressable
                                accessibilityRole="button"
                                disabled={isUploading}
                                onPress={() => {
                                    void takePhoto();
                                }}
                                className="min-h-11 flex-1 items-center justify-center rounded-xl border border-gray-300 bg-white px-3 py-2 active:opacity-80"
                            >
                                <Text className="text-sm font-medium text-gray-800">
                                    Volver a tomar
                                </Text>
                            </Pressable>
                            <Pressable
                                accessibilityRole="button"
                                disabled={isUploading}
                                onPress={clearReceipt}
                                className="min-h-11 flex-1 items-center justify-center rounded-xl border border-red-200 bg-white px-3 py-2 active:opacity-80"
                            >
                                <Text className="text-sm font-medium text-red-600">
                                    Quitar foto
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                ) : (
                    <View className="gap-2">
                        <Pressable
                            accessibilityRole="button"
                            disabled={isUploading}
                            onPress={() => {
                                void takePhoto();
                            }}
                            className="min-h-12 items-center justify-center rounded-xl border border-primary bg-indigo-50 px-4 py-3 active:opacity-80"
                        >
                            <Text className="text-base font-medium text-primary">
                                📷 Fotografiar comprobante
                            </Text>
                        </Pressable>
                        <Pressable
                            accessibilityRole="button"
                            disabled={isUploading}
                            onPress={() => {
                                void pickFromGallery();
                            }}
                            className="min-h-12 items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-3 active:opacity-80"
                        >
                            <Text className="text-base font-medium text-gray-700">
                                Elegir de la galería
                            </Text>
                        </Pressable>
                    </View>
                )}

                {pickerError ? (
                    <View className="flex-row items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5">
                        <Text accessibilityRole="alert" className="flex-1 text-sm text-red-700">
                            {pickerError}
                        </Text>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Cerrar mensaje de error"
                            onPress={clearError}
                            className="rounded-lg px-2 py-1 active:opacity-70"
                        >
                            <Text className="text-xs font-bold text-red-700">Cerrar</Text>
                        </Pressable>
                    </View>
                ) : null}
            </View>

            {isUploading ? (
                <View className="flex-row items-center justify-center gap-2 rounded-xl bg-indigo-50 p-3">
                    <ActivityIndicator size="small" />
                    <Text className="text-sm font-medium text-primary">
                        Subiendo comprobante…
                    </Text>
                </View>
            ) : null}

            {error ? (
                <Text accessibilityRole="alert" className="text-sm text-red-600">
                    {error}
                </Text>
            ) : null}

            <AppButton
                title={isUploading ? "Subiendo comprobante…" : "Guardar"}
                disabled={isBusy}
                onPress={() => {
                    void handleSave();
                }}
            />
        </ScrollView>
    );
};

export default NewExpenseModal;
