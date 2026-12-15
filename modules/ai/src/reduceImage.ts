/**
 * The image formats the models read: one in another (HEIC, AVIF, BMP…) is redrawn, whatever its size.
 */
const MODEL_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];

/**
 * An image to upload for an AI function: as chosen, unless it's longer or heavier than the model needs, or in a format
 * the models don't read; then redrawn within `maxSide` (default 2,000 px), as a JPEG. The models read images of 3.75 MB
 * at most, while a photo as a phone takes it is often larger. A file the browser can't draw goes as it is: the function
 * then tells what it can't read.
 */
export const reduceImageForAI = async (
  file: Blob,
  options: { maxSide?: number; maxBytes?: number; quality?: number } = {}
): Promise<Blob> => {
  const maxSide = options.maxSide ?? 2000;
  const maxBytes = options.maxBytes ?? 2 * 1024 * 1024;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    return file;
  }
  try {
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= maxBytes && MODEL_IMAGE_TYPES.includes(file.type)) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d');
    // a JPEG has no transparency: the transparent pixels would turn black
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const reduced = await new Promise<Blob | null>(resolve =>
      canvas.toBlob(resolve, 'image/jpeg', options.quality ?? 0.85)
    );
    return reduced ?? file;
  } finally {
    bitmap.close();
  }
};
