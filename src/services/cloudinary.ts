interface ReceiptImage {
  uri: string;
  mimeType?: string | null;
  fileName?: string | null;
}

interface CloudinaryUploadResponse {
  secure_url?: unknown;
  error?: { message?: unknown };
}

function getCloudinaryErrorMessage(payload: unknown) {
  if (typeof payload !== 'object' || payload === null || !('error' in payload)) {
    return undefined;
  }

  const error = (payload as CloudinaryUploadResponse).error;
  return typeof error?.message === 'string' ? error.message : undefined;
}

export async function uploadReceipt(image: ReceiptImage): Promise<string> {
  const cloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error('Falta configurar Cloudinary en las variables de entorno.');
  }

  const formData = new FormData();
  formData.append(
    'file',
    {
      uri: image.uri,
      type: image.mimeType || 'image/jpeg',
      name: image.fileName || 'receipt.jpg',
    } as unknown as Blob,
  );
  formData.append('upload_preset', uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    { method: 'POST', body: formData },
  );

  let payload: CloudinaryUploadResponse | null = null;
  try {
    payload = (await response.json()) as CloudinaryUploadResponse;
  } catch {
    // Keep the HTTP status as the useful error when Cloudinary returns no JSON.
  }

  if (!response.ok) {
    throw new Error(
      getCloudinaryErrorMessage(payload) ?? `Falló la subida del comprobante (${response.status}).`,
    );
  }

  if (typeof payload?.secure_url !== 'string') {
    throw new Error('Cloudinary no devolvió la URL segura del comprobante.');
  }

  return payload.secure_url;
}

export function getReceiptThumbnail(url: string, width: number): string {
  const uploadSegment = '/image/upload/';
  if (!url.includes(uploadSegment)) {
    return url;
  }

  return url.replace(uploadSegment, `${uploadSegment}w_${width},q_auto/`);
}
