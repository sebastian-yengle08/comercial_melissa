import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Acceso al panel de la dueña con una clave compartida (PANEL_CLAVE). Es la versión
 * simple para empezar; el plan es cambiarla por Supabase Auth con perfiles.
 * Sin PANEL_CLAVE el panel queda cerrado para todos: nunca hay clave por defecto.
 */
export const COOKIE_PANEL = "cm-panel";
const MIN_CLAVE = 8;

function clave(): string | null {
  // al pegar la clave en Vercel suele colarse un espacio o un salto de línea al final: no cuenta como parte de la clave
  const c = process.env.PANEL_CLAVE?.trim();
  return c && c.length >= MIN_CLAVE ? c : null;
}

export function panelConfigurado(): boolean {
  return clave() !== null;
}

/** La sesión del panel caduca en el servidor a las 8 horas, no solo en la cookie. */
const SESION_MS = 8 * 60 * 60 * 1000;

// "version" es la huella guardada de la clave de la dueña: al cambiarla, las sesiones anteriores dejan de valer
// y conocer solo PANEL_CLAVE ya no basta para fabricar una sesión.
function firma(c: string, exp: string, version: string): string {
  return createHmac("sha256", c).update(`cm-panel-v3.${exp}.${version}`).digest("hex");
}

/** Valor de la cookie: "caducidad.firma", derivado de la clave; la clave misma nunca viaja de vuelta. */
export function tokenPanel(ahora = Date.now(), version = ""): string | null {
  const c = clave();
  if (!c) return null;
  const exp = String(ahora + SESION_MS);
  return `${exp}.${firma(c, exp, version)}`;
}

function iguales(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function claveCorrecta(intento: unknown): boolean {
  const c = clave();
  if (!c || typeof intento !== "string") return false;
  // se comparan los HMAC para que el largo de la clave no se pueda adivinar
  const h = (s: string) => createHmac("sha256", "cm-cmp").update(s).digest("hex");
  return iguales(h(intento), h(c));
}

export function valorCookie(cookies: string | null, nombre = COOKIE_PANEL): string | null {
  if (!cookies) return null;
  for (const parte of cookies.split(";")) {
    const i = parte.indexOf("=");
    if (i > 0 && parte.slice(0, i).trim() === nombre) return parte.slice(i + 1).trim();
  }
  return null;
}

export function esTokenValido(valor: string | null | undefined, ahora = Date.now(), version = ""): boolean {
  const c = clave();
  if (!c || !valor) return false;
  const i = valor.indexOf(".");
  if (i <= 0) return false;
  const exp = valor.slice(0, i);
  if (!/^\d{10,15}$/.test(exp) || Number(exp) <= ahora) return false;
  return iguales(valor.slice(i + 1), firma(c, exp, version));
}

/** Equipo reconocido: tras poner el código, ese navegador no lo vuelve a pedir en 30 días (la clave sí). */
export const COOKIE_EQUIPO = "cm-equipo";
export const DURACION_EQUIPO = 30 * 24 * 60 * 60;

export function tokenEquipo(version: string, ahora = Date.now()): string | null {
  const c = clave();
  if (!c) return null;
  const exp = String(ahora + DURACION_EQUIPO * 1000);
  return `${exp}.${firma(c, `equipo.${exp}`, version)}`;
}

export function esEquipoValido(valor: string | null | undefined, version: string, ahora = Date.now()): boolean {
  const c = clave();
  if (!c || !valor) return false;
  const [exp, sello] = valor.split(".");
  if (!sello || !/^\d{10,15}$/.test(exp) || Number(exp) <= ahora) return false;
  return iguales(sello, firma(c, `equipo.${exp}`, version));
}

/*
 * Freno a los intentos (por proceso): 5 fallos cada 15 minutos por dirección IP, para que
 * alguien que adivina desde afuera no deje fuera a la dueña. Además un tope general más alto
 * por si el ataque viene desde muchas direcciones.
 */
export const VENTANA_MS = 15 * 60 * 1000;
export const MAX_FALLOS = 5;
export const MAX_FALLOS_GENERAL = 50;
const GENERAL = "*";
const g = globalThis as unknown as { __fallosPanelIp?: Map<string, number[]> };

function recientes(quien: string, ahora: number): number[] {
  const mapa = (g.__fallosPanelIp ??= new Map<string, number[]>());
  return (mapa.get(quien) ?? []).filter((t) => ahora - t < VENTANA_MS);
}

export function demasiadosIntentos(ahora = Date.now(), quien = "?"): boolean {
  return recientes(quien, ahora).length >= MAX_FALLOS || recientes(GENERAL, ahora).length >= MAX_FALLOS_GENERAL;
}

export function anotarFallo(ahora = Date.now(), quien = "?") {
  const mapa = (g.__fallosPanelIp ??= new Map<string, number[]>());
  for (const k of [quien, GENERAL]) mapa.set(k, [...recientes(k, ahora), ahora]);
  // limpieza: sin esto el mapa crecería con cada dirección distinta
  if (mapa.size > 2000) {
    for (const [k, v] of mapa) if (v.every((t) => ahora - t >= VENTANA_MS)) mapa.delete(k);
  }
}
