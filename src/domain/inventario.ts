/** Reglas de marcas, gamas y stock. Puras: las usan el servidor y las pruebas. */

export type Lista = "marcas" | "gamas";
export const LISTAS: readonly Lista[] = ["marcas", "gamas"];

export type Item = { id: number; nombre: string };

/** Lo que el formulario de "Marca, gama y stock" guarda. */
export type AjusteBasico = {
  marcaId: number | null;
  gamaId: number | null;
  /** null = no se controla el stock (es opcional) */
  stock: number | null;
};

/** Todo lo que la dueña puede cambiar de un producto sin tocar el código. */
export type Ajuste = AjusteBasico & {
  /** foto subida desde el panel; null = se usa la foto del catálogo, si la hay */
  fotoUrl: string | null;
  /** agotado a mano, aunque el stock no se controle */
  agotado: boolean;
};

export const AJUSTE_VACIO: Ajuste = { marcaId: null, gamaId: null, stock: null, fotoUrl: null, agotado: false };

/** Un producto figura agotado si la dueña lo marcó o si su stock controlado llegó a cero. */
export function estaAgotado(a: Pick<Ajuste, "agotado" | "stock"> | undefined): boolean {
  return !!a && (a.agotado || a.stock === 0);
}

/** El interruptor "agotado": solo acepta true o false. */
export function validarAgotado(x: unknown): Resultado<boolean> {
  return typeof x === "boolean" ? { ok: true, valor: x } : { ok: false, error: "Elección no válida." };
}

/** Fotos que se aceptan al subir (el servidor las revisa por su contenido, no por el nombre). */
export const FORMATOS_FOTO = ["jpeg", "png", "webp", "avif"] as const;
/** Vercel rechaza cuerpos de más de 4,5 MB: el panel reduce la foto en el celular antes de enviarla. */
export const FOTO_MAX_BYTES = 4 * 1024 * 1024;
/** Lado mayor al guardar: suficiente para la ficha y la lupa, sin pesar de más. */
export const FOTO_LADO_MAX = 1400;

export const STOCK_MAXIMO = 100_000;

export type Resultado<T> = { ok: true; valor: T } | { ok: false; error: string };

export function esLista(x: unknown): x is Lista {
  return x === "marcas" || x === "gamas";
}

/** Nombre de marca o gama: 2 a 40 caracteres, espacios limpios. */
export function validarNombre(x: unknown): Resultado<string> {
  const n = typeof x === "string" ? x.replace(/\s+/g, " ").trim() : "";
  if (n.length < 2 || n.length > 40) {
    return { ok: false, error: "El nombre debe tener entre 2 y 40 letras." };
  }
  return { ok: true, valor: n };
}

/** Compara nombres sin importar mayúsculas ni tildes: "Gucci" y "gucci" son la misma marca. */
export function claveNombre(n: string): string {
  return n
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export function hayRepetido(items: readonly Item[], nombre: string, ignorarId?: number): boolean {
  const k = claveNombre(nombre);
  return items.some((i) => i.id !== ignorarId && claveNombre(i.nombre) === k);
}

/** Stock: vacío o null = no se controla; si no, un entero de 0 a STOCK_MAXIMO. */
export function validarStock(x: unknown): Resultado<number | null> {
  if (x === null || x === undefined || x === "") return { ok: true, valor: null };
  const n = typeof x === "string" && /^\d+$/.test(x.trim()) ? Number(x) : x;
  if (typeof n !== "number" || !Number.isSafeInteger(n) || n < 0 || n > STOCK_MAXIMO) {
    return { ok: false, error: `El stock debe ser un número entero de 0 a ${STOCK_MAXIMO.toLocaleString("en-US")}.` };
  }
  return { ok: true, valor: n };
}

/** Un id de marca o gama: entero positivo, o null para "sin asignar". */
export function validarIdOpcional(x: unknown): Resultado<number | null> {
  if (x === null || x === undefined || x === "") return { ok: true, valor: null };
  const n = typeof x === "string" && /^\d+$/.test(x) ? Number(x) : x;
  if (typeof n !== "number" || !Number.isSafeInteger(n) || n < 1) {
    return { ok: false, error: "Elección no válida." };
  }
  return { ok: true, valor: n };
}

export type CantidadPedida = { slug: string; cantidad: number };

/** Junta las líneas del pedido por producto: dos docenas del mismo modelo descuentan 2. */
export function totalesPorProducto(lineas: readonly CantidadPedida[]): CantidadPedida[] {
  const m = new Map<string, number>();
  for (const l of lineas) m.set(l.slug, (m.get(l.slug) ?? 0) + l.cantidad);
  return [...m].map(([slug, cantidad]) => ({ slug, cantidad }));
}

/** Lo único de las marcas que ve el público: sus nombres, ordenados. Sin ids ni cantidades. */
export function nombresDeMarcas(marcas: readonly Item[]): string[] {
  return marcas.map((m) => m.nombre).sort((a, b) => a.localeCompare(b, "es"));
}
