// localStorage de mentira para las pruebas: guarda en memoria y se puede
// configurar para que falle, como en un navegador con el almacenamiento bloqueado.
export function memoryStorage({ broken = false } = {}) {
  const data = new Map();
  const fail = () => {
    throw new Error("Almacenamiento bloqueado");
  };
  return {
    getItem: (key) => (broken ? fail() : data.has(key) ? data.get(key) : null),
    setItem: (key, value) => (broken ? fail() : void data.set(key, String(value))),
    removeItem: (key) => void data.delete(key),
  };
}
