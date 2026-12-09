// Photos are stored inline with the nominee (no file storage), so they are cropped and downscaled to a small JPEG.
export const PHOTO_RATIO = 3 / 4;
const PHOTO_WIDTH = 400;
const MAX_SOURCE = 1600;

// Reads an image file into an <img>, capping its size so the editor stays light.
export function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        const scale = Math.min(1, MAX_SOURCE / Math.max(img.width, img.height));
        if (scale === 1) return resolve(img);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        const small = new Image();
        small.onerror = () => reject(new Error("Invalid image"));
        small.onload = () => resolve(small);
        small.src = canvas.toDataURL("image/jpeg", 0.9);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Loads an already stored photo (a data URL) back into an <img> for the editor.
export function loadImageUrl(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error("Invalid image"));
    img.onload = () => resolve(img);
    img.src = url;
  });
}

// Crops the visible part of `img` to a JPEG data URL. `scale` and `x`/`y` are measured in the editor's
// frame of `frameWidth` px: the image is drawn `scale` times its size with its top-left corner at (x, y).
export function cropToDataUrl(img, { scale, x, y, frameWidth }) {
  const canvas = document.createElement("canvas");
  canvas.width = PHOTO_WIDTH;
  canvas.height = Math.round(PHOTO_WIDTH / PHOTO_RATIO);
  const sw = frameWidth / scale;
  const sh = sw / PHOTO_RATIO;
  canvas.getContext("2d").drawImage(img, -x / scale, -y / scale, sw, sh, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}
