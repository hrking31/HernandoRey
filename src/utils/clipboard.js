// Copia un texto al portapapeles. Devuelve true si se copió y false si el
// navegador no lo permite (sin portapapeles, sin permiso o página sin foco).
export async function copyText(text, clipboard = globalThis.navigator?.clipboard) {
  if (!clipboard?.writeText) return false;
  try {
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
