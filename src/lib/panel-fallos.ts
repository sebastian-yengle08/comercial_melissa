import "server-only";
import { createHash } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { anotarFallo, demasiadosIntentos, MAX_FALLOS, MAX_FALLOS_GENERAL, VENTANA_MS } from "./panel-auth";
import { registrarError } from "./seguridad-api";

/**
 * Freno a los intentos de entrar al panel que vale también en Vercel.
 * Los fallos se anotan en la memoria del proceso (rápido) y, si hay Supabase, en la tabla
 * `panel_fallos` (compartida por todas las instancias). Si la base falla, se sigue solo con la
 * memoria: un fallo de la base no debe dejar fuera a la dueña.
 */
export interface AlmacenFallos {
  contar(quien: string, desde: Date): Promise<{ propios: number; general: number }>;
  anotar(quien: string): Promise<void>;
}

/** Lo que se guarda no es la dirección IP sino una huella de ella. */
export function huella(quien: string): string {
  return createHash("sha256").update(`cm-fallo.${quien}`).digest("hex").slice(0, 32);
}

export function almacenSupabase(db: Pick<SupabaseClient, "from">): AlmacenFallos {
  return {
    async contar(quien, desde) {
      const consulta = () => db.from("panel_fallos").select("id", { count: "exact", head: true }).gte("creado", desde.toISOString());
      const [propios, general] = await Promise.all([consulta().eq("quien", quien), consulta()]);
      if (propios.error) throw new Error(propios.error.message);
      if (general.error) throw new Error(general.error.message);
      return { propios: propios.count ?? 0, general: general.count ?? 0 };
    },
    async anotar(quien) {
      const { error } = await db.from("panel_fallos").insert({ quien });
      if (error) throw new Error(error.message);
      // limpieza: lo de más de un día ya no sirve para nada
      await db.from("panel_fallos").delete().lt("creado", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());
    },
  };
}

const g = globalThis as unknown as { __almacenFallos?: AlmacenFallos | null };

function almacenPorDefecto(): AlmacenFallos | null {
  if (g.__almacenFallos !== undefined) return g.__almacenFallos;
  const url = process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  g.__almacenFallos = url && clave ? almacenSupabase(createClient(url, clave, { auth: { persistSession: false } })) : null;
  return g.__almacenFallos;
}

/** ¿Esta dirección (o el sistema entero) ya agotó sus intentos? */
export async function intentosAgotados(
  quien: string,
  ahora = Date.now(),
  almacen: AlmacenFallos | null = almacenPorDefecto(),
): Promise<boolean> {
  if (demasiadosIntentos(ahora, quien)) return true;
  if (!almacen) return false;
  try {
    const { propios, general } = await almacen.contar(huella(quien), new Date(ahora - VENTANA_MS));
    return propios >= MAX_FALLOS || general >= MAX_FALLOS_GENERAL;
  } catch (e) {
    registrarError("No se pudieron contar los intentos del panel", e);
    return false;
  }
}

export async function registrarFallo(
  quien: string,
  ahora = Date.now(),
  almacen: AlmacenFallos | null = almacenPorDefecto(),
): Promise<void> {
  anotarFallo(ahora, quien);
  if (!almacen) return;
  try {
    await almacen.anotar(huella(quien));
  } catch (e) {
    registrarError("No se pudo anotar el intento fallido del panel", e);
  }
}
