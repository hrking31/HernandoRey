// Convierte el logo elegido en una imagen pequeña que se guarda dentro de la
// base de datos (junto a la tecnología), sin subir archivos aparte.
const MAX_CHARS = 40000;
const SIZE = 96;

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Devuelve la imagen como texto "data:image/…". Lanza un error si no sirve. */
export async function readLogo(file) {
  // El SVG se guarda tal cual: es pequeño y se ve nítido a cualquier tamaño.
  if (file.type === "image/svg+xml") {
    const url = await readAsDataUrl(file);
    if (url.length > MAX_CHARS) throw new Error("El archivo SVG es demasiado grande");
    return url;
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, SIZE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const url = canvas.toDataURL("image/webp", 0.9);
  if (url.length > MAX_CHARS) throw new Error("La imagen es demasiado grande");
  return url;
}
