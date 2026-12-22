// Formatos del CV que comparten el PDF y la página /cv.

// +573028446805 → +57 302 844 6805 (otros formatos se dejan igual).
export const prettyPhone = (phone) =>
  phone.replace(/^\+57(\d{3})(\d{3})(\d{4})$/, "+57 $1 $2 $3");

// https://www.sitio.com/ → sitio.com
export const noProtocol = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

// HERNANDO → Hernando (vacío si no hay texto).
export const capital = (text) => (text ? text[0].toUpperCase() + text.slice(1).toLowerCase() : "");

// Nombre y apellido con la inicial en mayúscula; sin ninguno de los dos, queda vacío.
export const fullName = (first, last) => [first, last].map(capital).filter(Boolean).join(" ");
