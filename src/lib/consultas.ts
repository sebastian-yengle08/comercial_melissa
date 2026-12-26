import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { FilaToque, Toque } from "@/domain/consultas";

/**
 * Toques a los botones de WhatsApp (tabla `consultas_whatsapp`). Anónimos: no se guarda quién fue.
 * Sin Supabase (desarrollo local) se guardan en memoria, con tope.
 */
const MAX_MEMORIA = 5000;
const MAX_LECTURA = 20000;

const g = globalThis as unknown as { __toquesMemoria?: FilaToque[] };

function cliente() {
  const url = process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && clave ? createClient(url, clave, { auth: { persistSession: false } }) : null;
}

/** Lanza si la base falla; la ruta pública lo registra y responde igual (contar no debe molestar a nadie). */
export async function registrarToque(t: Toque): Promise<void> {
  const db = cliente();
  if (!db) {
    const lista = (g.__toquesMemoria ??= []);
    lista.push({ creado: new Date().toISOString(), pagina: t.pagina, producto: t.producto });
    if (lista.length > MAX_MEMORIA) lista.splice(0, lista.length - MAX_MEMORIA);
    return;
  }
  const { error } = await db.from("consultas_whatsapp").insert({ pagina: t.pagina, producto: t.producto });
  if (error) throw new Error(error.message);
}

/** Toques desde un instante (los más recientes primero). */
export async function leerToques(desde: Date): Promise<FilaToque[]> {
  const db = cliente();
  if (!db) return (g.__toquesMemoria ?? []).filter((f) => Date.parse(f.creado) >= desde.getTime());
  const { data, error } = await db
    .from("consultas_whatsapp")
    .select("creado,pagina,producto")
    .gte("creado", desde.toISOString())
    .order("creado", { ascending: false })
    .limit(MAX_LECTURA)
    .returns<FilaToque[]>();
  if (error) throw new Error(error.message);
  return data ?? [];
}
