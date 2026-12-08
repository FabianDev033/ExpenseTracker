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

function postMultipartFormData(
  url: string,
  formData: FormData,
): Promise<{ status: number; ok: boolean; bodyText: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.timeout = 30000;

    xhr.onload = () => {
      resolve({
        status: xhr.status,
        ok: xhr.status >= 200 && xhr.status < 300,
        bodyText: typeof xhr.responseText === 'string' ? xhr.responseText : '',
      });
    };

    xhr.onerror = () => {
      reject(new Error('No se pudo conectar con Cloudinary. Revisá tu conexión a internet.'));
    };

    xhr.ontimeout = () => {
      reject(new Error('La subida tardó demasiado. Revisá tu conexión e intentá nuevamente.'));
    };

    xhr.send(formData);
  });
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

  // En Expo SDK 58 / RN 0.88 el fetch global rechaza objetos { uri, type, name } en FormData
  // ("Unsupported FormDataPart implementation"). XMLHttpRequest usa NetworkingModule nativo y sí lo soporta.
  const response = await postMultipartFormData(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    formData,
  );

  let payload: CloudinaryUploadResponse | null = null;
  try {
    payload = JSON.parse(response.bodyText) as CloudinaryUploadResponse;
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
