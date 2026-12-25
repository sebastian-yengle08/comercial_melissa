import { CATEGORIAS, ETIQUETA_UNIDAD, slugProducto, type Categoria, type Producto, type UnidadVenta } from "@/data/muestras";
import { TALLAS_FALSA } from "./docena";
import type { Resultado } from "./inventario";

/** Estas categorías se arman por docena (base o talla): su unidad no se elige. */
const POR_DOCENA: readonly Categoria[] = ["tacos", "falsas", "plataformas", "huellas"];

const UNIDAD_POR_DEFECTO: Record<Categoria, UnidadVenta> = {
  tacos: "docena",
  falsas: "docena",
  plataformas: "docena",
  huellas: "docena",
  microporoso: "plancha",
  cartones: "plancha",
  pegamentos: "unidad",
  bolsas: "millar",
  accesorios: "unidad",
  acabados: "unidad",
};

export const LIMITES_PRODUCTO = { modelo: 80, detalle: 140 } as const;

/** Unidades que se pueden elegir en una categoría (vacío = la unidad es fija). */
export function unidadesElegibles(c: Categoria): UnidadVenta[] {
  if (POR_DOCENA.includes(c)) return [];
  return (Object.keys(ETIQUETA_UNIDAD) as UnidadVenta[]).filter((u) => u !== "docena");
}

export function unidadPorDefecto(c: Categoria): UnidadVenta {
  return UNIDAD_POR_DEFECTO[c];
}

const MAX_MEDIDAS = 6;
export type Medidas = { valoresEje: number[]; etiquetasEje: string[] };

/** "4, 6" son bases; "27-29, 30-31" son medidas con nombre propio. No se mezclan. */
export function leerMedidas(x: unknown): Resultado<Medidas> {
  const partes = limpiar(x)
    .replace(/\s*-\s*/g, "-")
    .split(/\s*[,;]\s*|\s+y\s+/)
    .filter(Boolean);
  const error = "Escribe las bases o tallas separadas por comas, por ejemplo 4, 6, 8 o 27-29, 30-31.";
  if (partes.length < 1 || partes.length > MAX_MEDIDAS || new Set(partes).size !== partes.length) return { ok: false, error };
  if (partes.every((p) => /^[1-9]\d?$/.test(p))) {
    return { ok: true, valor: { valoresEje: partes.map(Number).sort((a, b) => a - b), etiquetasEje: [] } };
  }
  if (partes.every((p) => /^\d{2}-\d{2}$/.test(p))) {
    return { ok: true, valor: { valoresEje: partes.map((_, i) => i + 1), etiquetasEje: partes } };
  }
  return { ok: false, error };
}

/** Cómo se arma la docena de cada categoría. Lo fija el negocio, no se pide en el formulario. */
function ejeDe(c: Categoria): Pick<Producto, "eje" | "valoresEje"> {
  if (c === "tacos") return { eje: "base", valoresEje: [4, 6, 8] };
  if (c === "falsas" || c === "plataformas") return { eje: "talla", valoresEje: [...TALLAS_FALSA] };
  return { eje: null, valoresEje: [] };
}

function limpiar(x: unknown): string {
  // eslint-disable-next-line no-control-regex
  return typeof x === "string" ? x.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim() : "";
}

function validarMedida(x: unknown, c: Categoria): Resultado<string | null> {
  const m = limpiar(x);
  if (!m) return { ok: true, valor: null };
  if (c !== "tacos") return { ok: false, error: "Solo los tacos llevan medida." };
  if (!/^\d{1,2}$/.test(m)) return { ok: false, error: "La medida es un número, por ejemplo 5, 7 o 9." };
  return { ok: true, valor: m };
}

function validarTextos(c: Record<string, unknown>): Resultado<{ modelo: string; detalle: string }> {
  const modelo = limpiar(c.modelo);
  if (modelo.length < 1 || modelo.length > LIMITES_PRODUCTO.modelo) {
    return { ok: false, error: `Escribe el nombre o modelo (hasta ${LIMITES_PRODUCTO.modelo} letras).` };
  }
  const detalle = limpiar(c.detalle);
  if (detalle.length > LIMITES_PRODUCTO.detalle) {
    return { ok: false, error: `El detalle no puede pasar de ${LIMITES_PRODUCTO.detalle} letras.` };
  }
  return { ok: true, valor: { modelo, detalle } };
}

/** Valida un producto nuevo y lo arma completo. Sin precio ni foto: la foto se sube después desde el panel. */
export function validarProductoNuevo(x: unknown, slugsExistentes: ReadonlySet<string>): Resultado<Producto> {
  const c = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const categoria = CATEGORIAS.find((k) => k.id === c.categoria)?.id;
  if (!categoria) return { ok: false, error: "Elige la categoría." };

  const t = validarTextos(c);
  if (!t.ok) return t;
  const medida = validarMedida(c.medida, categoria);
  if (!medida.ok) return medida;

  let medidas: Medidas | null = null;
  if (categoria === "tacos" && c.bases !== undefined && limpiar(c.bases) !== "") {
    const b = leerMedidas(c.bases);
    if (!b.ok) return b;
    medidas = b.valor;
  }

  let unidadVenta = UNIDAD_POR_DEFECTO[categoria];
  const elegibles = unidadesElegibles(categoria);
  if (elegibles.length > 0 && c.unidadVenta !== undefined && c.unidadVenta !== "") {
    const u = elegibles.find((k) => k === c.unidadVenta);
    if (!u) return { ok: false, error: "Elige una unidad de venta de la lista." };
    unidadVenta = u;
  }

  // la dirección siempre lleva el prefijo de la categoría: el nombre mismo debe tener letras o números
  if (!/[\p{L}\p{N}]/u.test(t.valor.modelo)) return { ok: false, error: "Escribe un nombre con letras o números." };
  const slug = slugProducto(categoria, t.valor.modelo, medida.valor);
  if (slugsExistentes.has(slug)) return { ok: false, error: "Ya existe un producto con ese nombre." };

  return {
    ok: true,
    valor: {
      slug,
      categoria,
      modelo: t.valor.modelo,
      medida: medida.valor,
      unidadVenta,
      ...ejeDe(categoria),
      ...medidas,
      precioCentimos: null,
      fotoUrl: null,
      fotosExtra: [],
      detalle: t.valor.detalle,
    },
  };
}

export type EdicionProducto = { modelo: string; medida: string | null; detalle: string; activo: boolean } & Partial<Medidas>;

/** Valida los cambios de un producto existente. La dirección (slug) y la categoría no cambian. */
export function validarEdicionProducto(x: unknown, categoria: Categoria): Resultado<EdicionProducto> {
  const c = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const t = validarTextos(c);
  if (!t.ok) return t;
  const medida = validarMedida(c.medida, categoria);
  if (!medida.ok) return medida;
  if (typeof c.activo !== "boolean") return { ok: false, error: "Indica si el producto se muestra o no." };
  const valor: EdicionProducto = { modelo: t.valor.modelo, medida: medida.valor, detalle: t.valor.detalle, activo: c.activo };
  // sin el campo no se tocan las bases que ya tiene
  if (categoria === "tacos" && c.bases !== undefined) {
    const b = leerMedidas(c.bases);
    if (!b.ok) return b;
    Object.assign(valor, b.valor);
  }
  return { ok: true, valor };
}
