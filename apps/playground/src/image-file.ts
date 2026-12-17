// Leave room for base64 expansion and the RTM message envelope.
const MAX_IMAGE_BYTES = 20 * 1024;
const MAX_DECODE_BYTES = 10 * 1024 * 1024;
export const IMAGE_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export async function encodeImageFile(file: File): Promise<string> {
  if (!IMAGE_FILE_TYPES.includes(file.type) || file.size === 0) {
    throw new Error('Choose a non-empty JPEG, PNG, or WebP image.');
  }
  if (file.size > MAX_DECODE_BYTES) {
    throw new Error('Choose an image smaller than 10 MiB, or send an image URL.');
  }

  const image = file.size <= MAX_IMAGE_BYTES ? file : await resizeImage(file);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string') {
        reject(new Error('Could not read the selected image.'));
        return;
      }
      resolve(dataUrl.slice(dataUrl.indexOf(',') + 1));
    };
    reader.readAsDataURL(image);
  });
}

async function resizeImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Image resizing is unavailable. Send an image URL instead.');

    for (const maxDimension of [640, 480, 320, 240, 160]) {
      const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const jpeg = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.75)
      );
      if (jpeg && jpeg.size <= MAX_IMAGE_BYTES) return jpeg;
    }
  } finally {
    bitmap.close();
  }

  throw new Error('The resized image is too large. Send an image URL instead.');
}
