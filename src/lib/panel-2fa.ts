import "server-only";
import { createClient } from "@supabase/supabase-js";
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "node:crypto";
import { base32, pasoDelCodigo } from "./totp";

/**
 * Segunda comprobación para entrar al panel (tabla `panel_2fa`, una sola fila). La llave de la app se guarda
 * cifrada con una clave derivada de PANEL_CLAVE y los códigos de respaldo solo como huella.
 * Si ella pierde el teléfono y los códigos, se vacía esa tabla desde Supabase.
 */
export type DosPasos = { secreto: string | null; respaldos: string[]; ultimoPaso: number; activado: string };

type Fila = { secreto: string; respaldos: string[]; ultimo_paso: number; activado: string };

const g = globalThis as unknown as { __dosPasosMemoria?: Fila | null };

function cliente() {
  const url = process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && clave ? createClient(url, clave, { auth: { persistSession: false } }) : null;
}

const llave = () => createHmac("sha256", process.env.PANEL_CLAVE?.trim() ?? "").update("cm-2fa-v1").digest();

function cifrar(texto: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", llave(), iv);
  const cuerpo = Buffer.concat([c.update(texto, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), cuerpo].map((b) => b.toString("base64")).join(".");
}

/** null si ya no se puede descifrar (cambió PANEL_CLAVE): quedan los códigos de respaldo. */
function descifrar(x: string): string | null {
  try {
    const [iv, sello, cuerpo] = x.split(".").map((p) => Buffer.from(p, "base64"));
    const d = createDecipheriv("aes-256-gcm", llave(), iv);
    d.setAuthTag(sello);
    return Buffer.concat([d.update(cuerpo), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}

const normalizar = (x: string) => x.replace(/[\s-]/g, "").toUpperCase();
const huella = (codigo: string) => createHash("sha256").update(`cm-respaldo.${normalizar(codigo)}`).digest("hex");

/** null si no está activada. Si la base falla, lanza (no se deja pasar adivinando). */
export async function leerDosPasos(): Promise<DosPasos | null> {
  const db = cliente();
  let f: Fila | null = g.__dosPasosMemoria ?? null;
  if (db) {
    const { data, error } = await db
      .from("panel_2fa")
      .select("secreto,respaldos,ultimo_paso,activado")
      .eq("id", 1)
      .maybeSingle<Fila>();
    if (error && error.code !== "PGRST205" && error.code !== "42P01") throw new Error(error.message);
    f = data;
  }
  return f
    ? { secreto: descifrar(f.secreto), respaldos: f.respaldos, ultimoPaso: Number(f.ultimo_paso), activado: f.activado }
    : null;
}

/** Activa la verificación y devuelve los códigos de respaldo, que solo se ven esta vez. */
export async function activarDosPasos(secreto: string, paso: number): Promise<string[]> {
  const codigos = Array.from({ length: 8 }, () =>
    base32(randomBytes(8)).slice(0, 12).replace(/(.{4})(?=.)/g, "$1-"),
  );
  const fila: Fila = {
    secreto: cifrar(secreto),
    respaldos: codigos.map(huella),
    ultimo_paso: paso,
    activado: new Date().toISOString(),
  };
  const db = cliente();
  if (!db) g.__dosPasosMemoria = fila;
  else {
    const { error } = await db.from("panel_2fa").upsert({ id: 1, ...fila });
    if (error) throw new Error(error.message);
  }
  return codigos;
}

export async function desactivarDosPasos(): Promise<void> {
  const db = cliente();
  if (!db) {
    g.__dosPasosMemoria = null;
    return;
  }
  const { error } = await db.from("panel_2fa").delete().eq("id", 1);
  if (error) throw new Error(error.message);
}

/** Acepta el código de la app o uno de respaldo. Cada código sirve una sola vez. */
export async function usarCodigo(dos: DosPasos, intento: unknown, ahora = Date.now()): Promise<boolean> {
  if (typeof intento !== "string" || intento.length > 40) return false;
  const limpio = normalizar(intento);
  const db = cliente();
  const paso = dos.secreto ? pasoDelCodigo(dos.secreto, limpio, ahora) : null;
  if (paso !== null) {
    if (paso <= dos.ultimoPaso) return false;
    if (!db) {
      if (g.__dosPasosMemoria) g.__dosPasosMemoria.ultimo_paso = paso;
      return true;
    }
    // la condición va en la misma orden: dos entradas a la vez no pueden gastar el mismo código
    const { data, error } = await db.from("panel_2fa").update({ ultimo_paso: paso }).eq("id", 1).lt("ultimo_paso", paso).select("id");
    if (error) throw new Error(error.message);
    return (data?.length ?? 0) > 0;
  }
  const h = huella(limpio);
  if (!dos.respaldos.includes(h)) return false;
  const quedan = dos.respaldos.filter((r) => r !== h);
  if (!db) {
    if (g.__dosPasosMemoria) g.__dosPasosMemoria.respaldos = quedan;
    return true;
  }
  const { data, error } = await db.from("panel_2fa").update({ respaldos: quedan }).eq("id", 1).contains("respaldos", dos.respaldos).select("id");
  if (error) throw new Error(error.message);
  return (data?.length ?? 0) > 0;
}
