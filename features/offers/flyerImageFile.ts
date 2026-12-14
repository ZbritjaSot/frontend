export const FLYER_IMAGE_MAX_BYTES = 8 * 1024 * 1024;
/** Flyer pages are A4 portrait (1414 × 2000); the server center-crops to that ratio. */
export const FLYER_IMAGE_MIN_WIDTH = 900;
export const FLYER_IMAGE_MIN_HEIGHT = 1273;

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function flyerImageFileError(
  file: { name: string; type: string; size: number },
  pixels?: { width: number; height: number } | null,
): string | null {
  const named = /\.(jpe?g|png|webp)$/i.test(file.name);
  if (!ALLOWED_TYPES.has(file.type) && !named) {
    return "Ngarko një foto JPEG, PNG ose WebP.";
  }

  if (file.size > FLYER_IMAGE_MAX_BYTES) {
    return "Fotoja duhet të jetë më e vogël se 8 MB.";
  }

  if (pixels == null) {
    return null;
  }

  if (pixels.height <= pixels.width) {
    return "Fotoja duhet të jetë vertikale (më e lartë se e gjerë). Rekomandohet A4, 1414 × 2000 px.";
  }

  if (pixels.width < FLYER_IMAGE_MIN_WIDTH || pixels.height < FLYER_IMAGE_MIN_HEIGHT) {
    return "Fotoja duhet të jetë së paku 900 × 1273 px. Rekomandohet 1414 × 2000 px.";
  }

  return null;
}

export function readImageSize(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const size = { width: image.naturalWidth, height: image.naturalHeight };
      URL.revokeObjectURL(url);
      resolve(size);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable"));
    };
    image.src = url;
  });
}
