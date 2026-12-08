import { useCallback, useState } from 'react';
import { Alert, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import {
  optimizeReceiptImage,
  type CapturedReceipt,
} from '../services/receiptImage';

function confirmPrePermissionDialog(): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      'Permiso de cámara',
      'Necesitamos acceso a la cámara para fotografiar el comprobante de tu gasto. Si preferís, podés elegir una foto de tu galería o guardar el gasto sin comprobante.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
          onPress: () => resolve(false),
        },
        {
          text: 'Continuar',
          onPress: () => resolve(true),
        },
      ],
      {
        cancelable: true,
        onDismiss: () => resolve(false),
      },
    );
  });
}

export function useReceiptPicker() {
  const [receipt, setReceipt] = useState<CapturedReceipt | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [pickerError, setPickerError] = useState<string | null>(null);

  const processAsset = useCallback(async (asset: ImagePicker.ImagePickerAsset) => {
    setIsProcessing(true);
    setPickerError(null);
    try {
      const optimized = await optimizeReceiptImage({
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
        fileSize: asset.fileSize,
        fileName: asset.fileName,
      });
      setReceipt(optimized);
    } catch {
      setPickerError('No pudimos procesar la imagen seleccionada. Intentá nuevamente.');
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const pickFromGallery = useCallback(async () => {
    setPickerError(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
      });

      if (result.canceled || !result.assets?.[0]) {
        return;
      }

      await processAsset(result.assets[0]);
    } catch {
      setPickerError('No pudimos abrir la galería. Podés guardar el gasto sin comprobante.');
    }
  }, [processAsset]);

  const showDeniedFallback = useCallback(
    (canAskAgain: boolean) => {
      const buttons = [
        { text: 'Ahora no', style: 'cancel' as const },
        {
          text: 'Elegir de galería',
          onPress: () => {
            void pickFromGallery();
          },
        },
      ];

      if (!canAskAgain) {
        buttons.push({
          text: 'Abrir Ajustes',
          onPress: () => {
            void Linking.openSettings();
          },
        });
      }

      Alert.alert(
        'Sin permiso de cámara',
        canAskAgain
          ? 'No se otorgó permiso para usar la cámara. Podés elegir una foto de tu galería o guardar el gasto sin comprobante.'
          : 'El permiso de cámara fue desactivado en el dispositivo. Podés habilitarlo desde Ajustes o elegir una foto de tu galería.',
        buttons,
      );
    },
    [pickFromGallery],
  );

  const takePhoto = useCallback(async () => {
    setPickerError(null);
    try {
      const currentPermission = await ImagePicker.getCameraPermissionsAsync();
      let status = currentPermission.status;
      let canAskAgain = currentPermission.canAskAgain;

      if (status !== 'granted') {
        if (!canAskAgain) {
          showDeniedFallback(false);
          return;
        }

        // Pre-Permission Dialog propio antes de disparar el diálogo nativo del SO.
        const userAcceptedPreDialog = await confirmPrePermissionDialog();
        if (!userAcceptedPreDialog) {
          return;
        }

        const requested = await ImagePicker.requestCameraPermissionsAsync();
        status = requested.status;
        canAskAgain = requested.canAskAgain;

        if (status !== 'granted') {
          showDeniedFallback(canAskAgain);
          return;
        }
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 1,
      });

      if (result.canceled || !result.assets?.[0]) {
        return;
      }

      await processAsset(result.assets[0]);
    } catch (error) {
      const detail = error instanceof Error ? error.message : '';
      const noCameraApp = detail.includes('Failed to resolve activity');
      setPickerError(
        noCameraApp
          ? 'Este dispositivo no tiene una cámara disponible. Probá elegir una foto de la galería.'
          : 'No pudimos abrir la cámara. Probá elegir una foto de la galería.',
      );
    }
  }, [processAsset, showDeniedFallback]);

  const clearReceipt = useCallback(() => {
    setReceipt(null);
    setPickerError(null);
  }, []);

  const clearError = useCallback(() => {
    setPickerError(null);
  }, []);

  return {
    receipt,
    isProcessing,
    pickerError,
    takePhoto,
    pickFromGallery,
    clearReceipt,
    clearError,
  };
}
