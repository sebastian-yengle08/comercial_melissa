import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import { type DatosNegocio, NEGOCIO_POR_DEFECTO, validarNegocio } from "@/domain/negocio";
import { registrarError } from "./seguridad-api";

/**
 * Datos del negocio editables desde el panel (tabla `negocio`, una sola fila).
 * Si no hay nada guardado, o la base falla, el sitio sigue con los valores del código:
 * un problema de la base nunca debe quitar el botón de WhatsApp.
 */
type Fila = { telefono: string; direccion: string; mensaje_interes: string; horario: string };

const g = globalThis as unknown as { __negocioMemoria?: DatosNegocio };

function cliente() {
  const url = process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && clave ? createClient(url, clave, { auth: { persistSession: false } }) : null;
}

/** Lee los datos; `cache` evita repetir la consulta dentro de una misma página. */
export const leerNegocio = cache(async (): Promise<DatosNegocio> => {
  const db = cliente();
  if (!db) return g.__negocioMemoria ?? NEGOCIO_POR_DEFECTO;
  try {
    const { data, error } = await db
      .from("negocio")
      .select("telefono,direccion,mensaje_interes,horario")
      .eq("id", 1)
      .maybeSingle<Fila>();
    if (error) throw new Error(error.message);
    if (!data) return NEGOCIO_POR_DEFECTO;
    const r = validarNegocio({
      telefono: data.telefono,
      direccion: data.direccion,
      mensajeInteres: data.mensaje_interes,
      horario: data.horario,
    });
    return r.ok ? r.valor : NEGOCIO_POR_DEFECTO;
  } catch (e) {
    registrarError("No se pudieron leer los datos del negocio", e);
    return NEGOCIO_POR_DEFECTO;
  }
});

/** Guarda los datos ya validados. Lanza si la base falla (la ruta responde con un error claro). */
export async function guardarNegocio(d: DatosNegocio): Promise<void> {
  const db = cliente();
  if (!db) {
    g.__negocioMemoria = d;
    return;
  }
  const { error } = await db.from("negocio").upsert({
    id: 1,
    telefono: d.telefono,
    direccion: d.direccion,
    mensaje_interes: d.mensajeInteres,
    horario: d.horario,
    actualizado: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}
