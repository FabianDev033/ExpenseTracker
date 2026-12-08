import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const MAX_RECEIPT_WIDTH = 1200;
const RECEIPT_JPEG_QUALITY = 0.6;

export interface RawPickedAsset {
  uri: string;
  width: number;
  height: number;
  fileSize?: number | null;
  fileName?: string | null;
}

export interface CapturedReceipt {
  uri: string;
  width: number;
  height: number;
  originalSizeBytes: number | null;
  optimizedSizeBytes: number | null;
  mimeType: string;
  fileName: string;
}

async function getFileSizeBytes(uri: string): Promise<number | null> {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    return typeof blob.size === 'number' && blob.size > 0 ? blob.size : null;
  } catch {
    return null;
  }
}

export function formatFileSize(bytes: number | null): string {
  if (bytes === null || !Number.isFinite(bytes) || bytes <= 0) {
    return 'N/D';
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function optimizeReceiptImage(asset: RawPickedAsset): Promise<CapturedReceipt> {
  const originalSizeBytes =
    typeof asset.fileSize === 'number' && asset.fileSize > 0
      ? asset.fileSize
      : await getFileSizeBytes(asset.uri);

  const context = ImageManipulator.manipulate(asset.uri);

  // Redimensionamos solo si supera 1200 px de ancho para no agrandar imágenes chicas.
  if (asset.width > MAX_RECEIPT_WIDTH) {
    context.resize({ width: MAX_RECEIPT_WIDTH });
  }

  const renderedImage = await context.renderAsync();
  const savedImage = await renderedImage.saveAsync({
    compress: RECEIPT_JPEG_QUALITY,
    format: SaveFormat.JPEG,
  });

  const optimizedSizeBytes = await getFileSizeBytes(savedImage.uri);

  return {
    uri: savedImage.uri,
    width: savedImage.width,
    height: savedImage.height,
    originalSizeBytes,
    optimizedSizeBytes,
    mimeType: 'image/jpeg',
    fileName: 'receipt.jpg',
  };
}
