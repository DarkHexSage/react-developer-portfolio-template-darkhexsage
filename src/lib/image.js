// Turn any pasted / dropped / picked image into a web-friendly file:
// resized to at most MAX_WIDTH wide and re-encoded as WebP (JPEG fallback).

const MAX_WIDTH = 1600;
const QUALITY = 0.85;

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That file isn't an image the browser can read. Try a PNG, JPG or WebP."));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

export async function prepareImage(file, { maxWidth = MAX_WIDTH } = {}) {
  if (!file || !file.type.startsWith("image/")) {
    throw new Error("That file isn't an image. Use a PNG, JPG or WebP.");
  }
  const img = await loadImage(file);
  const scale = Math.min(1, maxWidth / img.naturalWidth);
  const width = Math.round(img.naturalWidth * scale);
  const height = Math.round(img.naturalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, width, height);

  // WebP keeps transparency (cert badges, cut-out portraits).
  let blob = await canvasToBlob(canvas, "image/webp", QUALITY);
  let ext = "webp";
  if (!blob || blob.type !== "image/webp") {
    // Older Safari can't encode WebP: use PNG for transparent images, JPEG otherwise.
    const hasAlpha = (() => {
      const d = ctx.getImageData(0, 0, width, height).data;
      for (let i = 3; i < d.length; i += 4 * 16) if (d[i] < 255) return true;
      return false;
    })();
    if (hasAlpha) {
      blob = await canvasToBlob(canvas, "image/png");
      ext = "png";
    } else {
      blob = await canvasToBlob(canvas, "image/jpeg", QUALITY);
      ext = "jpg";
    }
  }
  const dataUrl = await blobToDataUrl(blob);
  return {
    dataUrl,
    base64: dataUrl.split(",")[1],
    ext,
    width,
    height,
    bytes: blob.size,
  };
}

// Pull the first image out of a paste or drop event.
export function imageFromTransfer(dataTransfer) {
  if (!dataTransfer) return null;
  const files = Array.from(dataTransfer.files || []);
  const fromFiles = files.find((f) => f.type.startsWith("image/"));
  if (fromFiles) return fromFiles;
  const items = Array.from(dataTransfer.items || []);
  const item = items.find((i) => i.kind === "file" && i.type.startsWith("image/"));
  return item ? item.getAsFile() : null;
}
