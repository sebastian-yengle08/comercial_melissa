import type { Resultado } from "./inventario";

/** Desde dónde se tocó el botón. Lista cerrada: el servidor no acepta otros textos. */
export const PAGINAS = ["inicio", "catalogo", "producto", "armar", "pedido", "otra"] as const;
export type Pagina = (typeof PAGINAS)[number];

export const ETIQUETA_PAGINA: Record<Pagina, string> = {
  inicio: "Portada",
  catalogo: "Catálogo",
  producto: "Página de un producto",
  armar: "Armar docena",
  pedido: "Pedido",
  otra: "Otras páginas",
};

export type Toque = { pagina: Pagina; producto: string | null };
export type FilaToque = { creado: string; pagina: string; producto: string | null };

/**
 * Valida lo que manda el navegador. La página debe estar en la lista; el producto, si no existe en el
 * catálogo, simplemente se descarta (el toque se cuenta igual, sin producto).
 */
export function validarToque(x: unknown, slugsValidos: ReadonlySet<string>): Resultado<Toque> {
  const c = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const pagina = PAGINAS.find((p) => p === c.pagina);
  if (!pagina) return { ok: false, error: "Página no válida." };
  const producto = typeof c.producto === "string" && slugsValidos.has(c.producto) ? c.producto : null;
  return { ok: true, valor: { pagina, producto } };
}

/** Qué página es, según la dirección. */
export function paginaDe(ruta: string): Pagina {
  if (ruta === "/" || ruta === "") return "inicio";
  const primero = ruta.split("/")[1];
  return PAGINAS.find((p) => p === primero) ?? "otra";
}

const HORAS_LIMA = -5; // Perú no tiene horario de verano

/** Día de Lima (AAAA-MM-DD) de un instante: los días del resumen son los de la dueña, no los del servidor. */
export function diaLima(t: number): string {
  return new Date(t + HORAS_LIMA * 3_600_000).toISOString().slice(0, 10);
}

export type Resumen = {
  hoy: number;
  ultimos7: number;
  ultimos30: number;
  /** Los últimos 14 días, el más viejo primero (incluye días en cero). */
  porDia: { dia: string; n: number }[];
  porPagina: { pagina: Pagina; n: number }[];
  productos: { slug: string; n: number }[];
};

const DIA_MS = 86_400_000;

/** Cuenta los toques de los últimos 30 días. Nada se inventa: sin filas, todo en cero. */
export function resumir(filas: readonly FilaToque[], ahora: number): Resumen {
  const hoyClave = diaLima(ahora);
  const dias: string[] = [];
  for (let i = 13; i >= 0; i--) dias.push(diaLima(ahora - i * DIA_MS));
  const porDia = new Map(dias.map((d) => [d, 0]));
  const paginas = new Map<Pagina, number>();
  const productos = new Map<string, number>();
  let hoy = 0;
  let u7 = 0;
  let u30 = 0;
  const desde7 = diaLima(ahora - 6 * DIA_MS);
  const desde30 = diaLima(ahora - 29 * DIA_MS);

  for (const f of filas) {
    const t = Date.parse(f.creado);
    if (!Number.isFinite(t)) continue;
    const d = diaLima(t);
    if (d > hoyClave || d < desde30) continue;
    u30++;
    if (d >= desde7) u7++;
    if (d === hoyClave) hoy++;
    if (porDia.has(d)) porDia.set(d, (porDia.get(d) ?? 0) + 1);
    const p = PAGINAS.find((x) => x === f.pagina) ?? "otra";
    paginas.set(p, (paginas.get(p) ?? 0) + 1);
    if (f.producto) productos.set(f.producto, (productos.get(f.producto) ?? 0) + 1);
  }

  const ordenar = <T extends { n: number }>(a: T[]) => a.sort((x, y) => y.n - x.n);
  return {
    hoy,
    ultimos7: u7,
    ultimos30: u30,
    porDia: dias.map((dia) => ({ dia, n: porDia.get(dia) ?? 0 })),
    porPagina: ordenar([...paginas].map(([pagina, n]) => ({ pagina, n }))),
    productos: ordenar([...productos].map(([slug, n]) => ({ slug, n }))).slice(0, 10),
  };
}
