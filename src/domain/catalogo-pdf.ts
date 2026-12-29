/**
 * Catálogo en PDF: qué va en cada página. Las medidas son píxeles de una hoja A4 a 150 ppp,
 * las mismas que usa el dibujo (lib/catalogo-pdf-lienzo). Sin DOM, para poder probarlo.
 */
import type { Categoria, UnidadVenta } from "@/data/muestras";

export type ProductoPdf = {
  slug: string;
  nombre: string;
  categoria: Categoria;
  detalle: string;
  unidadVenta: UnidadVenta;
  valoresEje: readonly number[];
  etiquetasEje?: readonly string[];
  fotoUrl: string | null;
  activo: boolean;
  agotado: boolean;
};

export const HOJA = { ancho: 1240, alto: 1754, margen: 94, inicio: 196, fin: 1668 } as const;
export const ALTO = { cabecera: 170, fotos: 436, subtitulo: 76, lista: 54 } as const;

export const SECCIONES: readonly { id: Categoria; titulo: string; frase: string }[] = [
  { id: "tacos", titulo: "Tacos", frase: "Por docena, por base o talla según el modelo." },
  { id: "plataformas", titulo: "Plataformas", frase: "Por docena, en tallas 5 a 9." },
  { id: "falsas", titulo: "Falsas", frase: "Por docena, en las tallas que indica cada modelo." },
  { id: "huellas", titulo: "Huellas", frase: "Por docena, en la marca que elijas." },
  { id: "microporoso", titulo: "Microporoso", frase: "Por plancha o por metro." },
  { id: "cartones", titulo: "Cartones", frase: "Para armar la base del calzado." },
  { id: "pegamentos", titulo: "Pegamentos", frase: "Cementos, jebes, limpiadores y disolventes." },
  { id: "accesorios", titulo: "Accesorios", frase: "Cambreras, clavos, hilo, lona y más." },
  { id: "acabados", titulo: "Acabados", frase: "Brillos, tintes y polichadores." },
  { id: "bolsas", titulo: "Bolsas", frase: "Por unidad o por millar." },
];

export type Bloque =
  | { tipo: "cabecera"; y: number; titulo: string; frase: string }
  | { tipo: "subtitulo"; y: number; texto: string }
  | { tipo: "fotos"; y: number; productos: ProductoPdf[] }
  | { tipo: "lista"; y: number; productos: ProductoPdf[]; tinte: boolean };

export type Plan = {
  /** páginas de productos; la portada y el índice van antes y la página de pedido después */
  hojas: Bloque[][];
  indice: { titulo: string; total: number; pagina: number }[];
  total: number;
};

/** Portada e índice ocupan las páginas 1 y 2. */
const PRIMERA_DE_PRODUCTOS = 3;

export function planCatalogo(productos: readonly ProductoPdf[]): Plan {
  const visibles = productos.filter((p) => p.activo);
  const hojas: Bloque[][] = [[]];
  const indice: Plan["indice"] = [];
  let y: number = HOJA.inicio;

  const nueva = () => {
    hojas.push([]);
    y = HOJA.inicio;
  };
  const cabe = (alto: number) => y + alto <= HOJA.fin;

  for (const s of SECCIONES) {
    const todos = visibles.filter((p) => p.categoria === s.id);
    if (todos.length === 0) continue;
    const con = todos.filter((p) => p.fotoUrl);
    const sin = todos.filter((p) => !p.fotoUrl);

    // el título nunca queda solo al pie: entra con su primera fila
    if (!cabe(ALTO.cabecera + (con.length ? ALTO.fotos : ALTO.lista * 2))) nueva();
    hojas[hojas.length - 1].push({ tipo: "cabecera", y, titulo: s.titulo, frase: s.frase });
    y += ALTO.cabecera;
    indice.push({ titulo: s.titulo, total: todos.length, pagina: hojas.length - 1 + PRIMERA_DE_PRODUCTOS });

    const seguir = (alto: number) => {
      if (cabe(alto)) return;
      nueva();
      hojas[hojas.length - 1].push({ tipo: "subtitulo", y, texto: `${s.titulo}, continuación` });
      y += ALTO.subtitulo;
    };

    for (let i = 0; i < con.length; i += 3) {
      seguir(ALTO.fotos);
      hojas[hojas.length - 1].push({ tipo: "fotos", y, productos: con.slice(i, i + 3) });
      y += ALTO.fotos;
    }
    if (con.length && sin.length) {
      seguir(ALTO.subtitulo + ALTO.lista);
      hojas[hojas.length - 1].push({ tipo: "subtitulo", y, texto: `Más modelos de ${s.titulo.toLowerCase()}` });
      y += ALTO.subtitulo;
    }
    for (let i = 0; i < sin.length; i += 2) {
      seguir(ALTO.lista);
      hojas[hojas.length - 1].push({ tipo: "lista", y, productos: sin.slice(i, i + 2), tinte: (i / 2) % 2 === 0 });
      y += ALTO.lista;
    }
  }

  return { hojas, indice, total: visibles.length };
}

/** La línea chica bajo el nombre: marca o presentación, tallas en las falsas y la unidad de venta. */
export function detallePdf(p: ProductoPdf): string {
  const tallas = p.etiquetasEje?.length ? `Bases ${p.etiquetasEje.join(", ")}` : p.categoria === "falsas" && p.valoresEje.length ? `Tallas ${p.valoresEje.join(", ")}` : "";
  const unidad = p.fotoUrl ? "" : p.unidadVenta;
  const marca = p.categoria === "tacos" || p.categoria === "plataformas" ? p.detalle : "";
  // un taco sin las tres bases habituales se avisa, para que no pidan una que no hay
  const incompleto = p.categoria === "tacos" && !p.etiquetasEje?.length && p.valoresEje.length > 0 && ![4, 6, 8].every((b) => p.valoresEje.includes(b));
  const bases = incompleto ? `Solo ${p.valoresEje.length === 1 ? "base" : "bases"} ${p.valoresEje.join(" y ")}` : "";
  return [p.agotado ? "Agotado" : "", bases, tallas || marca, unidad].filter(Boolean).join(" · ");
}
