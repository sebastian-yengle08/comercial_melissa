import type { Resultado } from "./inventario";

export const CLAVE_MIN = 8;
export const CLAVE_MAX = 100;

/** Claves que cualquiera probaría primero. No es una lista exhaustiva: frena lo más obvio. */
const COMUNES = new Set([
  "12345678", "123456789", "1234567890", "87654321", "11111111", "00000000", "password", "contraseña", "contrasena",
  "qwertyui", "qwerty123", "abcd1234", "admin123", "administrador", "iloveyou", "consorcio", "consorciomajoer",
  "majoer", "majoer123", "majoer2026", "panel123", "clave123", "calzado", "trujillo",
]);

const sinAcentos = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/**
 * Valida la clave nueva que elige la dueña. Cualquier clave sirve mientras no sea corta ni obvia:
 * puede ser una frase, con espacios y tildes. La actual se pasa solo para no aceptar la misma.
 */
export function validarClaveNueva(nueva: unknown, actual: unknown): Resultado<string> {
  if (typeof nueva !== "string") return { ok: false, error: "Escribe la clave nueva." };
  if (nueva.length < CLAVE_MIN) return { ok: false, error: `La clave nueva debe tener al menos ${CLAVE_MIN} caracteres.` };
  if (nueva.length > CLAVE_MAX) return { ok: false, error: `La clave nueva no puede pasar de ${CLAVE_MAX} caracteres.` };
  if (nueva.trim() !== nueva) return { ok: false, error: "La clave no puede empezar ni terminar con espacios." };
  if (new Set(nueva).size < 4) return { ok: false, error: "Esa clave es muy fácil de adivinar. Usa más letras o números distintos." };
  if (COMUNES.has(sinAcentos(nueva).replace(/\s+/g, ""))) {
    return { ok: false, error: "Esa clave es muy común y es fácil de adivinar. Elige otra." };
  }
  if (typeof actual === "string" && nueva === actual) {
    return { ok: false, error: "La clave nueva tiene que ser distinta de la actual." };
  }
  return { ok: true, valor: nueva };
}
