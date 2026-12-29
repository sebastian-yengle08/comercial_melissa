import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import { PRODUCTOS, type Categoria, type Producto, type UnidadVenta } from "@/data/muestras";
import type { Eje } from "@/domain/frases";
import type { EdicionProducto } from "@/domain/producto-catalogo";
import { repoCatalogo } from "./catalogo-repo";
import { registrarError } from "./seguridad-api";

/**
 * Catálogo de productos (tabla `productos`). La dueña lo edita desde el panel.
 * Si la base no responde o aún está vacía, el sitio usa la lista del código (src/data/muestras.ts):
 * un problema de la base nunca deja el catálogo en blanco.
 */
export type ProductoAdmin = Producto & { activo: boolean };

type Fila = {
  slug: string;
  categoria: Categoria;
  modelo: string;
  medida: string | null;
  unidad_venta: UnidadVenta;
  eje: Eje | null;
  valores_eje: number[];
  etiquetas_eje: string[] | null;
  precio_centimos: number | null;
  foto_url: string | null;
  fotos_extra: string[];
  detalle: string;
  activo: boolean;
  orden: number;
};

const COLUMNAS =
  "slug,categoria,modelo,medida,unidad_venta,eje,valores_eje,etiquetas_eje,precio_centimos,foto_url,fotos_extra,detalle,activo,orden";

const g = globalThis as unknown as { __productosMemoria?: ProductoAdmin[] };

function cliente() {
  const url = process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && clave ? createClient(url, clave, { auth: { persistSession: false } }) : null;
}

const delCodigo = (): ProductoAdmin[] => PRODUCTOS.map((p) => ({ ...p, activo: true }));
const memoria = () => (g.__productosMemoria ??= delCodigo());

function aProducto(f: Fila): ProductoAdmin {
  return {
    slug: f.slug,
    categoria: f.categoria,
    modelo: f.modelo,
    medida: f.medida,
    unidadVenta: f.unidad_venta,
    eje: f.eje,
    valoresEje: f.valores_eje ?? [],
    etiquetasEje: f.etiquetas_eje ?? [],
    precioCentimos: f.precio_centimos,
    fotoUrl: f.foto_url,
    fotosExtra: f.fotos_extra ?? [],
    detalle: f.detalle,
    activo: f.activo,
  };
}

/** Todos los productos, también los ocultos (para el panel). `cache`: una sola consulta por página. */
export const leerCatalogoAdmin = cache(async (): Promise<readonly ProductoAdmin[]> => {
  const db = cliente();
  if (!db) return memoria();
  try {
    const { data, error } = await db
      .from("productos")
      .select(COLUMNAS)
      .order("orden", { ascending: true })
      .limit(5000)
      .returns<Fila[]>();
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) return delCodigo();
    return data.map(aProducto);
  } catch (e) {
    registrarError("No se pudo leer el catálogo de la base; se usa el del código", e);
    return delCodigo();
  }
});

/** Fotos subidas desde el panel, por producto. Si no se pueden leer, el sitio sigue con las del catálogo. */
async function fotosDelPanel(): Promise<Map<string, string>> {
  try {
    const ajustes = Object.entries(await repoCatalogo().ajustes());
    return new Map(ajustes.flatMap(([slug, a]) => (a.fotoUrl ? [[slug, a.fotoUrl] as const] : [])));
  } catch (e) {
    registrarError("No se pudieron leer las fotos subidas desde el panel", e);
    return new Map();
  }
}

/**
 * Lo que ve el público: solo los productos que se muestran, con la foto que subió la dueña si la hay.
 * El panel usa `leerCatalogoAdmin`, que conserva la foto original para cuando ella quite la suya.
 */
export const leerCatalogo = cache(async (): Promise<readonly Producto[]> => {
  const [todos, fotos] = await Promise.all([leerCatalogoAdmin(), fotosDelPanel()]);
  return todos.filter((p) => p.activo).map((p) => ({ ...p, fotoUrl: fotos.get(p.slug) ?? p.fotoUrl }));
});

/** Un producto visible, o undefined (ocultos y desconocidos se tratan igual de cara al público). */
export async function obtenerProductoCat(slug: string): Promise<Producto | undefined> {
  return (await leerCatalogo()).find((p) => p.slug === slug);
}

/** Un producto aunque esté oculto (el panel sigue pudiendo subirle foto o marcarlo agotado). */
export async function obtenerProductoAdmin(slug: string): Promise<ProductoAdmin | undefined> {
  return (await leerCatalogoAdmin()).find((p) => p.slug === slug);
}

/** Agrega un producto al final. Devuelve false si ya existe esa dirección. */
export async function crearProducto(p: Producto): Promise<boolean> {
  const db = cliente();
  if (!db) {
    const lista = memoria();
    if (lista.some((x) => x.slug === p.slug)) return false;
    lista.push({ ...p, activo: true });
    return true;
  }
  const { data: ultimo, error: e1 } = await db
    .from("productos")
    .select("orden")
    .order("orden", { ascending: false })
    .limit(1)
    .returns<{ orden: number }[]>();
  if (e1) throw new Error(e1.message);
  const { error } = await db.from("productos").insert({
    slug: p.slug,
    categoria: p.categoria,
    modelo: p.modelo,
    medida: p.medida,
    unidad_venta: p.unidadVenta,
    eje: p.eje,
    valores_eje: [...p.valoresEje],
    etiquetas_eje: [...(p.etiquetasEje ?? [])],
    precio_centimos: p.precioCentimos,
    foto_url: p.fotoUrl,
    fotos_extra: [...p.fotosExtra],
    detalle: p.detalle,
    activo: true,
    orden: (ultimo?.[0]?.orden ?? 0) + 10,
  });
  if (error) {
    if (error.code === "23505") return false;
    throw new Error(error.message);
  }
  return true;
}

/** Guarda nombre, medida, detalle y si se muestra. Devuelve false si el producto no existe. */
export async function editarProducto(slug: string, e: EdicionProducto): Promise<boolean> {
  const db = cliente();
  if (!db) {
    const p = memoria().find((x) => x.slug === slug);
    if (!p) return false;
    Object.assign(p, e);
    return true;
  }
  const { data, error } = await db
    .from("productos")
    .update({
      modelo: e.modelo,
      medida: e.medida,
      detalle: e.detalle,
      activo: e.activo,
      ...(e.valoresEje && { valores_eje: e.valoresEje, etiquetas_eje: e.etiquetasEje ?? [] }),
      actualizado: new Date().toISOString(),
    })
    .eq("slug", slug)
    .select("slug");
  if (error) throw new Error(error.message);
  return (data?.length ?? 0) > 0;
}
