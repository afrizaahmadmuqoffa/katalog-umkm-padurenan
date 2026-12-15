function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("read"));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image"));
    image.src = src;
  });
}

export function validatePhotoFile(file: File): string | null {
  if (!["image/jpeg", "image/png"].includes(file.type)) {
    return "Format file harus JPG atau PNG.";
  }
  if (file.size > 2 * 1024 * 1024) {
    return "Ukuran foto maksimal 2 MB.";
  }
  return null;
}

function canvasBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("canvas"))),
      "image/jpeg",
      quality
    );
  });
}

export async function compressPhoto(file: File): Promise<File> {
  const dataUrl = await readFile(file);
  const image = await loadImage(dataUrl);
  const maxDimension = 1280;
  let { width, height } = image;
  if (Math.max(width, height) > maxDimension) {
    const ratio = maxDimension / Math.max(width, height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas");
  context.fillStyle = "#FFFDF6";
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  let blob = await canvasBlob(canvas, 0.84);
  if (blob.size > 900 * 1024) {
    blob = await canvasBlob(canvas, 0.7);
  }
  if (blob.size > 2 * 1024 * 1024) throw new Error("too-big");

  return new File([blob], "foto-usaha.jpg", { type: "image/jpeg" });
}
