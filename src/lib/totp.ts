import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/** Códigos de 6 dígitos que cambian cada 30 segundos (RFC 6238), los de Google Authenticator y similares. */
const ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const PERIODO_MS = 30_000;

export function base32(bytes: Buffer): string {
  let bits = 0;
  let valor = 0;
  let salida = "";
  for (const b of bytes) {
    valor = ((valor << 8) | b) & 0xffff;
    bits += 8;
    while (bits >= 5) {
      salida += ALFABETO[(valor >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  return bits ? salida + ALFABETO[(valor << (5 - bits)) & 31] : salida;
}

export function desdeBase32(texto: string): Buffer {
  let bits = 0;
  let valor = 0;
  const salida: number[] = [];
  for (const letra of texto) {
    const i = ALFABETO.indexOf(letra);
    if (i < 0) throw new Error("base32 no válido");
    valor = ((valor << 5) | i) & 0xffff;
    bits += 5;
    if (bits >= 8) {
      salida.push((valor >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(salida);
}

export const secretoNuevo = () => base32(randomBytes(20));
export const secretoValido = (x: unknown): x is string => typeof x === "string" && /^[A-Z2-7]{32}$/.test(x);

export function codigoEnPaso(secreto: string, paso: number): string {
  const contador = Buffer.alloc(8);
  contador.writeBigUInt64BE(BigInt(paso));
  const h = createHmac("sha1", desdeBase32(secreto)).update(contador).digest();
  const n = h.readUInt32BE(h[h.length - 1] & 15) & 0x7fffffff;
  return String(n % 1_000_000).padStart(6, "0");
}

/** El paso de tiempo al que corresponde el código, admitiendo uno antes o después; null si no coincide. */
export function pasoDelCodigo(secreto: string, codigo: string, ahora = Date.now()): number | null {
  if (!/^\d{6}$/.test(codigo)) return null;
  const actual = Math.floor(ahora / PERIODO_MS);
  for (const paso of [actual, actual - 1, actual + 1]) {
    if (timingSafeEqual(Buffer.from(codigoEnPaso(secreto, paso)), Buffer.from(codigo))) return paso;
  }
  return null;
}

export function enlaceApp(secreto: string): string {
  const nombre = encodeURIComponent("Consorcio Majoer");
  return `otpauth://totp/${nombre}:Panel?secret=${secreto}&issuer=${nombre}`;
}
