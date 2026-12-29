import "server-only";
import { createClient } from "@supabase/supabase-js";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { leerDosPasos } from "./panel-2fa";
import { claveCorrecta, COOKIE_EQUIPO, esEquipoValido, esTokenValido, tokenEquipo, tokenPanel, valorCookie } from "./panel-auth";

/**
 * Clave del panel elegida por la dueña (tabla `panel_acceso`). Se guarda cifrada con scrypt y una sal
 * propia: ni el servidor ni quien vea la base puede leerla. Mientras no haya una guardada, vale la
 * clave PANEL_CLAVE del servidor; una vez guardada, solo vale la de ella.
 */
const PREFIJO = "scrypt1";
const LARGO = 64;

const g = globalThis as unknown as { __claveMemoria?: { hash: string; actualizado: string } | null };

function cliente() {
  const url = process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && clave ? createClient(url, clave, { auth: { persistSession: false } }) : null;
}

function derivar(clave: string, sal: Buffer): Promise<Buffer> {
  return new Promise((ok, mal) => scrypt(clave.normalize("NFKC"), sal, LARGO, (e, k) => (e ? mal(e) : ok(k))));
}

/** "scrypt1$sal$hash" (ambos en base64). */
export async function cifrarClave(clave: string): Promise<string> {
  const sal = randomBytes(16);
  const h = await derivar(clave, sal);
  return `${PREFIJO}$${sal.toString("base64")}$${h.toString("base64")}`;
}

export async function claveCoincide(intento: string, almacenado: string): Promise<boolean> {
  const [pref, sal64, h64] = almacenado.split("$");
  if (pref !== PREFIJO || !sal64 || !h64) return false;
  const esperado = Buffer.from(h64, "base64");
  const obtenido = await derivar(intento, Buffer.from(sal64, "base64"));
  return esperado.length === obtenido.length && timingSafeEqual(esperado, obtenido);
}

export type AccesoGuardado = { hash: string; actualizado: string } | null;

/** La clave guardada por la dueña, o null si todavía no eligió una. Si la base falla, lanza (no se adivina). */
export async function leerAcceso(): Promise<AccesoGuardado> {
  const db = cliente();
  if (!db) return g.__claveMemoria ?? null;
  const { data, error } = await db
    .from("panel_acceso")
    .select("clave_hash,actualizado")
    .eq("id", 1)
    .maybeSingle<{ clave_hash: string; actualizado: string }>();
  if (error) {
    // tabla aún no creada: es como no tener clave propia (vale la del servidor)
    if (error.code === "PGRST205" || error.code === "42P01") return null;
    throw new Error(error.message);
  }
  return data ? { hash: data.clave_hash, actualizado: data.actualizado } : null;
}

export async function guardarClave(clave: string): Promise<void> {
  const hash = await cifrarClave(clave);
  const db = cliente();
  if (!db) {
    g.__claveMemoria = { hash, actualizado: new Date().toISOString() };
    return;
  }
  const { error } = await db.from("panel_acceso").upsert({ id: 1, clave_hash: hash, actualizado: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

/** ¿Es esta la clave vigente? La de la dueña si ya eligió una; si no, la del servidor. */
export async function claveVigenteCorrecta(intento: unknown): Promise<boolean> {
  if (typeof intento !== "string" || intento.length === 0 || intento.length > 200) return false;
  const guardada = await leerAcceso();
  return guardada ? claveCoincide(intento, guardada.hash) : claveCorrecta(intento);
}

/** Cambia al cambiar la clave o al activar o desactivar el código: lo firmado antes deja de valer. */
async function version(): Promise<string> {
  const [acceso, dos] = await Promise.all([leerAcceso(), leerDosPasos()]);
  return (acceso?.hash ?? "") + (dos ? `|${dos.activado}` : "");
}

/** Cookie de sesión firmada con la clave vigente. */
export async function nuevaSesion(): Promise<string | null> {
  return tokenPanel(Date.now(), await version());
}

/** ¿La sesión es válida para la clave vigente? Si no se puede consultar la base, no se deja pasar. */
export async function sesionValida(valor: string | null | undefined): Promise<boolean> {
  if (!valor) return false;
  try {
    return esTokenValido(valor, Date.now(), await version());
  } catch {
    return false;
  }
}

export function panelAutorizado(request: Request): Promise<boolean> {
  return sesionValida(valorCookie(request.headers.get("cookie")));
}

export async function nuevoEquipo(): Promise<string | null> {
  return tokenEquipo(await version());
}

export async function equipoReconocido(request: Request): Promise<boolean> {
  const valor = valorCookie(request.headers.get("cookie"), COOKIE_EQUIPO);
  return valor ? esEquipoValido(valor, await version()) : false;
}
