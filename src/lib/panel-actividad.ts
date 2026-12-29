import "server-only";
import { createClient } from "@supabase/supabase-js";
import { registrarError } from "./seguridad-api";

/**
 * Registro de actividad del panel: qué se hizo, cuándo y desde qué tipo de equipo.
 * No guarda direcciones IP ni claves. Anotar nunca debe impedir la acción: si falla, se sigue.
 */
export type Actividad = { creado: string; texto: string; equipo: string };

const DIAS = 90;
export const MAX_VISTAS = 100;

const g = globalThis as unknown as { __actividadMemoria?: Actividad[] };
const memoria = () => (g.__actividadMemoria ??= []);

function cliente() {
  const url = process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && clave ? createClient(url, clave, { auth: { persistSession: false } }) : null;
}

/** "Celular Android · Chrome". Basta para reconocer si fue ella; no identifica el aparato. */
export function equipoDe(agente: string | null): string {
  const a = agente ?? "";
  const aparato = /iPhone/.test(a)
    ? "iPhone"
    : /iPad/.test(a)
      ? "iPad"
      : /Android/.test(a)
        ? "Celular Android"
        : /Windows/.test(a)
          ? "Computadora Windows"
          : /Mac OS X/.test(a)
            ? "Mac"
            : /Linux/.test(a)
              ? "Computadora Linux"
              : "";
  const navegador = /Edg/.test(a)
    ? "Edge"
    : /SamsungBrowser/.test(a)
      ? "Samsung Internet"
      : /Firefox|FxiOS/.test(a)
        ? "Firefox"
        : /OPR\//.test(a)
          ? "Opera"
          : /Chrome|CriOS/.test(a)
            ? "Chrome"
            : /Safari/.test(a)
              ? "Safari"
              : "";
  return [aparato, navegador].filter(Boolean).join(" · ") || "Equipo desconocido";
}

export async function anotar(request: Request, texto: string): Promise<void> {
  const fila = { texto: texto.slice(0, 200), equipo: equipoDe(request.headers.get("user-agent")) };
  try {
    const db = cliente();
    if (!db) {
      memoria().unshift({ creado: new Date().toISOString(), ...fila });
      memoria().length = Math.min(memoria().length, MAX_VISTAS);
      return;
    }
    const { error } = await db.from("panel_actividad").insert(fila);
    if (error) throw new Error(error.message);
    await db.from("panel_actividad").delete().lt("creado", new Date(Date.now() - DIAS * 86_400_000).toISOString());
  } catch (e) {
    registrarError("No se pudo anotar la actividad del panel", e);
  }
}

/** Lo último primero. */
export async function leerActividad(): Promise<Actividad[]> {
  const db = cliente();
  if (!db) return memoria();
  const { data, error } = await db
    .from("panel_actividad")
    .select("creado,texto,equipo")
    .order("creado", { ascending: false })
    .limit(MAX_VISTAS);
  if (error) throw new Error(error.message);
  return data as Actividad[];
}
