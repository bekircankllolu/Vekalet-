import { supabase } from './supabase';
import { getProofUploadUrl, createProof, type OrderProof } from './api';

const PROOFS_BUCKET = 'proofs';

// Tek bir kanıt dosyasını imzalı URL ile Storage'a yükler, ardından metadata kaydeder.
export async function uploadProof(
  orderId: string,
  file: File,
  coords?: { latitude: number; longitude: number },
): Promise<OrderProof> {
  const target = await getProofUploadUrl(orderId, file.name);

  const { error: uploadError } = await supabase.storage
    .from(PROOFS_BUCKET)
    .uploadToSignedUrl(target.path, target.token, file);

  if (uploadError) {
    throw new Error(`Dosya yüklenemedi: ${uploadError.message}`);
  }

  const mediaType: 'photo' | 'video' = file.type.startsWith('video') ? 'video' : 'photo';

  return createProof(orderId, {
    mediaType,
    storagePath: target.path,
    latitude: coords?.latitude,
    longitude: coords?.longitude,
  });
}

// İmzalı görüntüleme URL'i (private bucket içeriğini göstermek için).
export async function getProofViewUrl(storagePath: string): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from(PROOFS_BUCKET)
    .createSignedUrl(storagePath, 60 * 60);
  if (error) return null;
  return data.signedUrl;
}

// Tarayıcıdan konum okur (opsiyonel, reddedilirse undefined döner).
export function getCurrentCoords(): Promise<{ latitude: number; longitude: number } | undefined> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) return resolve(undefined);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => resolve(undefined),
      { timeout: 8000 },
    );
  });
}
