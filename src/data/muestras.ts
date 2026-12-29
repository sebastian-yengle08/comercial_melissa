/**
 * Catálogo de Consorcio Majoer, tomado de la lista "MOD TACOS" de Erika.
 * Los precios y las fotos todavía no existen: precio null se muestra "[S/ precio]".
 * El catálogo vivo está en la tabla `productos` de Supabase (se edita desde el panel). Este archivo es la
 * siembra original de esa tabla y el respaldo del sitio si la base no responde.
 */
import { TALLAS_FALSA } from "@/domain/docena";
import type { Eje } from "@/domain/frases";

export type Categoria =
  | "tacos"
  | "falsas"
  | "plataformas"
  | "huellas"
  | "microporoso"
  | "cartones"
  | "pegamentos"
  | "bolsas"
  | "accesorios"
  | "acabados";

export type UnidadVenta =
  | "docena"
  | "plancha"
  | "unidad"
  | "millar"
  | "metro"
  | "rollo"
  | "kilo"
  | "caja";

export type Producto = {
  slug: string;
  categoria: Categoria;
  /** "Gucci", "Plus"… vacío cuando el producto no tiene modelo */
  modelo: string;
  /** medida del taco: "Taco Gucci x5" = modelo Gucci con medida 5 */
  medida: string | null;
  unidadVenta: UnidadVenta;
  /** eje por el que se arma la docena; null si no se arma */
  eje: Eje | null;
  valoresEje: readonly number[];
  precioCentimos: number | null;
  fotoUrl: string | null;
  /** otras fotos del mismo producto; la portada sigue siendo `fotoUrl` */
  fotosExtra: readonly string[];
  detalle: string;
  /** Medidas con nombre propio ("27-29"). Si hay, los valores del eje son 1, 2, 3… en el mismo orden. */
  etiquetasEje?: readonly string[];
};

/** Orden en que se muestran las categorías en chips, inicio y catálogo. */
export const CATEGORIAS: readonly { id: Categoria; etiqueta: string }[] = [
  { id: "tacos", etiqueta: "Tacos" },
  { id: "falsas", etiqueta: "Falsas" },
  { id: "plataformas", etiqueta: "Plataformas" },
  { id: "huellas", etiqueta: "Huellas" },
  { id: "microporoso", etiqueta: "Microporoso" },
  { id: "cartones", etiqueta: "Cartones" },
  { id: "pegamentos", etiqueta: "Pegamentos" },
  { id: "bolsas", etiqueta: "Bolsas" },
  { id: "accesorios", etiqueta: "Accesorios" },
  { id: "acabados", etiqueta: "Acabados" },
];

const SINGULAR: Record<Categoria, string> = {
  tacos: "Taco",
  falsas: "Falsa",
  plataformas: "Plataforma",
  huellas: "Huella",
  microporoso: "Microporoso",
  cartones: "Cartón",
  pegamentos: "",
  bolsas: "Bolsa",
  accesorios: "",
  acabados: "",
};

/** El nombre se compone; nunca se guardan códigos sueltos como "146" o "780". */
export function nombreProducto(p: Pick<Producto, "categoria" | "modelo" | "medida">): string {
  const base = [SINGULAR[p.categoria], p.modelo].filter(Boolean).join(" ");
  return p.medida ? `${base} x${p.medida}` : base;
}

function slugear(texto: string): string {
  return texto
    .replace(/½/g, "1/2")
    .replace(/¼/g, "1/4")
    .replace(/¾/g, "3/4")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Dirección (slug) de un producto: sale de su categoría, modelo y medida, y no cambia aunque se edite el nombre. */
export function slugProducto(categoria: Categoria, modelo: string, medida: string | null): string {
  return slugear([SINGULAR[categoria], modelo, medida ? `x${medida}` : ""].filter(Boolean).join(" "));
}

type Extra = {
  medida?: string;
  detalle?: string;
  eje?: Eje;
  valores?: readonly number[];
};

function nuevo(
  categoria: Categoria,
  modelo: string,
  unidadVenta: UnidadVenta,
  extra: Extra = {},
): Producto {
  const medida = extra.medida ?? null;
  return {
    slug: slugProducto(categoria, modelo, medida),
    categoria,
    modelo,
    medida,
    unidadVenta,
    eje: extra.eje ?? null,
    valoresEje: extra.valores ?? [],
    precioCentimos: null,
    fotoUrl: null,
    fotosExtra: [],
    detalle: extra.detalle ?? "",
  };
}

/** Los tacos se arman por docena, por base 4, 6 u 8. */
function taco(modelo: string, detalle: string, medida?: string): Producto {
  return nuevo("tacos", modelo, "docena", { medida, detalle, eje: "base", valores: [4, 6, 8] });
}

/**
 * Las falsas aceptan las tallas 5 a 9; `extras` son las medidas que el modelo ya tenía
 * además (la 3), que se conservan. Las tallas se cuentan en pares completos.
 */
function falsa(modelo: string, extras: readonly number[] = []): Producto {
  const valores = [...new Set([...TALLAS_FALSA, ...extras])].sort((a, b) => a - b);
  const detalle = extras.length > 0 ? `Tallas ${extras.join(", ")} y 5 a 9` : "Tallas 5 a 9";
  return nuevo("falsas", modelo, "docena", { detalle, eje: "talla", valores });
}

/** La línea Plastitak es la económica. Se añade al nombre sin cambiar la dirección de la ficha. */
const economica = (p: Producto): Producto => ({ ...p, modelo: `${p.modelo} económica` });

function plataforma(modelo: string): Producto {
  return nuevo("plataformas", modelo, "docena", {
    detalle: "Tallas 5 a 9",
    eje: "talla",
    valores: TALLAS_FALSA,
  });
}

// ─── Tacos ──────────────────────────────────────────────────────────────

const TACOS_PLASTITAK = [
  "300 Niña", "304", "306", "330", "324", "328", "541", "543", "544", "545 PL-12",
  "547 Brenda", "548", "550 PL-12", "552", "748", "770", "776 PL-12", "777 PL-12",
  "781", "782", "784 PL-12", "788 PL-12", "789", "794 PL-22", "799", "799-1", "799-2",
  "799-4", "799-5", "551 Princesa", "795 Princesa", "329 Gucci", "546 Gucci",
  "783 Gucci", "987 Gucci", "549 Morechi", "792 Morechi", "990 Morechi",
  "793 Padova", "901 Padova", "968", "971 PL-12", "971 PL-22", "974 PL-12", "979",
  "985", "988 PL-30", "991 PL-30", "904 PL-40", "995 PL-22", "905 PL-12",
] as const;

/** [modelo, dureza] */
const TACOS_PLASSTAK = [
  ["Madona", "70A18"],
  ["Brenta", "70A15"],
  ["548", "50A17"],
  ["158 PL-12", "70A01"],
  ["546", "50A13"],
  ["783", "70A13"],
] as const;

/** [modelo, medida, código de Erika] */
const TACOS_TACOPLAST = [
  ["Venezia", "5", ""], ["Venezia", "7", ""], ["Venezia", "9", ""],
  ["Porvenir", "7", ""], ["Porvenir", "9", ""],
  ["Madona", "5", ""],
  ["752", "7", "7T752"], ["752", "9", "9T752"],
  ["753", "7", "7T753"], ["753", "9", "9T753"],
  ["753 PL-12", "9", "9T753 PL12"],
  ["Lujo", "5", "5T2602"], ["Lujo", "7", "7T2602"], ["Lujo", "9", "9T2602"],
  ["Milán", "5", "5T2503"], ["Milán", "7", "7T2503"], ["Milán", "9", "9T2503"],
] as const;

/** Tacos que no van en base 4, 6 y 8: sus medidas tal como las nombra el taller. */
const MEDIDAS_PROPIAS: Record<string, string[]> = {
  "taco-300-nina": ["27-29", "30-31"],
};

const conMedidas = (p: Producto): Producto => {
  const e = MEDIDAS_PROPIAS[p.slug];
  return e ? { ...p, valoresEje: e.map((_, i) => i + 1), etiquetasEje: e } : p;
};

const TACOS: Producto[] = [
  ...TACOS_PLASTITAK.map((m) => taco(m, "Plastitak")),
  ...TACOS_PLASSTAK.map(([m, dureza]) => taco(`${m} ${dureza}`, "Plasstak")),
  ...TACOS_TACOPLAST.map(([m, medida, codigo]) =>
    taco(m, codigo ? `Tacoplast · código ${codigo}` : "Tacoplast", medida),
  ),
];

// ─── Falsas, plataformas, huellas ───────────────────────────────────────

const FALSAS: Producto[] = [
  economica(falsa("Plastitak sandalera")),
  economica(falsa("Plastitak cerrada", [3])),
  falsa("Falsaplast sandalera", [3]),
  falsa("de niña Plastitak"),
  falsa("Varesina"),
];

const PLATAFORMAS: Producto[] = [
  "PL 01 Nueva", "PL 03", "PL 05", "PL punta 01", "PL punta al peso", "PL al peso redonda",
  "PL chilena", "PL al peso cuadrada", "PL 12 cuadrada", "PL 22 barco", "PL 22 cuadrada",
  "PL 30 barco", "PL 30 redonda", "PL 30 cuadrada", "PL 40 redonda",
].map(plataforma);

const HUELLAS: Producto[] = [
  "negra cuadrada", "negra ancha", "con cola negra", "con cola camel", "virgen crepé",
  "camel cuadrada", "camel ancha o raya", "tofe cuadrada", "tofe ancha",
].map((m) => nuevo("huellas", m, "docena", { detalle: "Por docena · eliges la marca" }));

// ─── Planchas: microporoso y cartones ───────────────────────────────────

const MICROPOROSO: Producto[] = [
  ["Respira 4.5", ""], ["Belli 3.5", ""], ["Belli 4.5", ""], ["Belli 5", ""],
  ["Romas 5", ""], ["Romas 6", ""], ["Zebra azul 3.5", ""],
].map(([m]) => nuevo("microporoso", m, "plancha", { detalle: "Plancha" }));

const MICROPOROSO_METRO: Producto[] = ["1.5", "2", "3", "4"].map((e) =>
  nuevo("microporoso", `${e} · por metro`, "metro", { detalle: `Espesor ${e}` }),
);

const CARTONES: Producto[] = [
  "Cueroflex 1 ½", "Cueroflex 2", "Teflex 1", "Teflex 1 ½", "Teflex 2",
  "Fibra Venezia 2.5", "Termoplast 0.6", "Termoplast 0.8",
].map((m) => nuevo("cartones", m, "plancha", { detalle: "Plancha" }));

// ─── Pegamentos: cada presentación es un producto ───────────────────────

/** [marca, producto, presentaciones] */
const PEGAMENTOS_LISTA = [
  ["Artecola", "Cemento Regia", ["lata", "galón"]],
  ["Artecola", "Cemento Golpren", ["lata", "galón"]],
  ["Artecola", "Limpiopren", ["galón", "litro", "¼"]],
  ["Artecola", "Multiuso Afix", ["lata 17 L"]],
  ["Mercurio", "Jebe", ["lata", "galón"]],
  ["Mercurio", "Punti transparente", ["lata", "galón"]],
  ["Mercurio", "Disolvente", ["galón", "lata"]],
  ["Pegsa", "Calzapeg", ["lata", "galón plástico"]],
  ["Pegsa", "Superflex", ["lata"]],
  ["Pegsa", "Limpiopeg", ["galón plástico", "litro plástico"]],
  ["Pegsa", "Calzalam", ["balde"]],
  ["Pegsa", "Bencina", ["galón"]],
  ["Pegatón", "Jebe", ["lata", "galón plástico"]],
  ["Química Collmar", "Jebe", ["lata", "galón plástico"]],
  ["Tekno", "Cemento universal", ["galón"]],
  ["Uralam", "Uralam", ["galón", "litro"]],
] as const;

const PEGAMENTOS: Producto[] = PEGAMENTOS_LISTA.flatMap(([marca, producto, presentaciones]) =>
  presentaciones.map((pres) =>
    nuevo("pegamentos", `${marca === producto ? producto : `${producto} ${marca}`} · ${pres}`, "unidad", {
      detalle: marca,
    }),
  ),
);

// ─── Bolsas ─────────────────────────────────────────────────────────────

const BOLSAS: Producto[] = ["Cebolla 8x12", "Cebolla 10x15", "Celofán 8x12", "Celofán 10x15",
  "Celofán 9x14", "Celofán 11x16", "Cono 10x15", "Cono 12x17"].flatMap((m) => [
  nuevo("bolsas", `${m} · millar`, "millar", { detalle: "Por millar" }),
  nuevo("bolsas", `${m} · unidad`, "unidad", { detalle: "Por unidad" }),
]);

// ─── Accesorios ─────────────────────────────────────────────────────────

const ACCESORIOS: Producto[] = [
  nuevo("accesorios", "Cambrera ancha", "unidad"),
  nuevo("accesorios", "Cambrera delgada", "unidad"),
  nuevo("accesorios", "Cambrera niña", "unidad"),
  nuevo("accesorios", "Cambrera 1.5", "unidad"),
  nuevo("accesorios", "Cambrera 2.0", "unidad"),
  nuevo("accesorios", "Celastic 0.6", "unidad"),
  nuevo("accesorios", "Celastic 0.8", "unidad"),
  nuevo("accesorios", "Celastic 1.1", "unidad"),
  nuevo("accesorios", "Cierras amarillas", "unidad"),
  nuevo("accesorios", "Cierras rojas", "unidad"),
  nuevo("accesorios", "Cierras azul/morado", "unidad"),
  nuevo("accesorios", "Fundas anchas", "unidad"),
  nuevo("accesorios", "Fundas delgadas", "unidad"),
  nuevo("accesorios", "Chinches 1", "unidad"),
  nuevo("accesorios", "Chinches 1 ½", "unidad"),
  nuevo("accesorios", "Chinches 2", "unidad"),
  nuevo("accesorios", "Chinches 2 ½", "unidad"),
  nuevo("accesorios", "Chinches 3", "unidad"),
  nuevo("accesorios", "Chinches 4", "unidad"),
  nuevo("accesorios", "Cintillos ancho", "unidad"),
  nuevo("accesorios", "Cintillos delgado", "unidad"),
  nuevo("accesorios", "Clavo ¾ pulgada", "kilo", { detalle: "Por kilo" }),
  nuevo("accesorios", "Clavo 1 pulgada", "kilo", { detalle: "Por kilo" }),
  nuevo("accesorios", "Clavo perno 1 (1.80x24)", "unidad"),
  nuevo("accesorios", "Clavo perno ¾ (1.80x22)", "unidad"),
  nuevo("accesorios", "Clavo alfiler", "unidad"),
  nuevo("accesorios", "Hilo Pirámide · caja", "caja"),
  nuevo("accesorios", "Hilo Pirámide · unidad", "unidad"),
  nuevo("accesorios", "Lona delgada · rollo", "rollo"),
  nuevo("accesorios", "Lona delgada · metro", "metro"),
  nuevo("accesorios", "Pitarrafia 1 kg", "kilo", { detalle: "Por kilo" }),
  nuevo("accesorios", "Pitarrafia 2 kg a más", "kilo", { detalle: "Por kilo" }),
];

// ─── Acabados ───────────────────────────────────────────────────────────

const ACABADOS: Producto[] = [
  nuevo("acabados", "Ron galonera El Tigre", "unidad", { detalle: "El Tigre" }),
  nuevo("acabados", "Ron litro El Tigre", "unidad", { detalle: "El Tigre" }),
  nuevo("acabados", "Bencina galón El Tigre", "unidad", { detalle: "El Tigre" }),
  ...["Brillo negro ¼", "Brillo natural ¼", "Polichador litro", "Polichador ½", "Polichador ¼",
    "Tinte litro", "Tinte ½", "Tinte ¼"].map((m) =>
    nuevo("acabados", `${m} Magna`, "unidad", { detalle: "Magna" }),
  ),
];

/** Fotos en public/fotos, por slug del producto. Solo se listan las que ya existen. */
const FOTOS: Record<string, string> = {
  "taco-300-nina": "taco300",
  "taco-304": "taco304",
  "taco-306": "taco306",
  "taco-328": "taco328",
  "taco-544": "taco544",
  "taco-548": "taco548",
  "taco-550-pl-12": "taco550-pl12",
  "taco-551-princesa": "taco551",
  "taco-552": "tacokukax5",
  "taco-770": "taco770",
  "taco-776-pl-12": "taco776-pl12",
  "taco-777-pl-12": "taco777pl12",
  "taco-781": "taco781",
  "taco-782": "taco782",
  "taco-788-pl-12": "taco788pl12",
  "taco-789": "taco789",
  "taco-795-princesa": "taco795",
  "taco-799-2": "799-2",
  "taco-985": "taco985",
  "taco-988-pl-30": "taco988pl30",
  "taco-752-x7": "taco7t752",
  "taco-752-x9": "taco9t752alpeso",
  "taco-753-x7": "taco7t753",
  "taco-753-x9": "taco9t753",
  "taco-901-padova": "tacopadovax9",
  "taco-porvenir-x7": "tacoporvenirx7",
  "taco-venezia-x5": "tacoveneziax5",
  "taco-venezia-x7": "tacoveneziax7",
  "taco-venezia-x9": "tacoveneziax9",
  "plataforma-pl-01-nueva": "plataforma-01-nueva",
  "plataforma-pl-punta-01": "plataforma-01-punta",
  "plataforma-pl-03": "plataforma-03",
  "plataforma-pl-05": "plataforma-05",
  "plataforma-pl-12-cuadrada": "plataforma-12-cuadrada",
  "plataforma-pl-22-barco": "plataforma-22-barco",
  "plataforma-pl-22-cuadrada": "plataforma-22-cuadrada",
  "plataforma-pl-30-barco": "plataforma-30-barco",
  "plataforma-pl-30-cuadrada": "plataforma-30-cuadrada",
  "plataforma-pl-30-redonda": "plataforma-30-redonda",
  "plataforma-pl-40-redonda": "plataforma-40-redonda",
  "plataforma-pl-chilena": "plataforma-chilena",
  "plataforma-pl-al-peso-cuadrada": "plataforma-cuadrada-al-peso",
  "plataforma-pl-punta-al-peso": "plataforma-punta-al-peso",
};

/** Productos con varias fotos: la primera es la portada, las demás se ven en su página. */
const FOTOS_VARIAS: Record<string, string[]> = {
  "falsa-falsaplast-sandalera": ["falsasx3", "falsasx5", "falsasx7"],
  "falsa-plastitak-sandalera": ["falsa-sandalera-x5", "falsa-sandalera-x7", "falsa-sandalera-x9"],
  "falsa-plastitak-cerrada": ["falsa-cerrada-x5", "falsa-cerrada-x3", "falsa-cerrada-x7"],
};

const CON_FOTO = (lista: Producto[]): Producto[] =>
  lista.map(conMedidas).map((p) => {
    const varias = FOTOS_VARIAS[p.slug];
    if (varias) {
      const [portada, ...otras] = varias.map((f) => `/fotos/${f}.jpeg`);
      return { ...p, fotoUrl: portada, fotosExtra: otras };
    }
    return FOTOS[p.slug] ? { ...p, fotoUrl: `/fotos/${FOTOS[p.slug]}.jpeg` } : p;
  });

export const PRODUCTOS: readonly Producto[] = CON_FOTO([
  ...TACOS,
  ...FALSAS,
  ...PLATAFORMAS,
  ...HUELLAS,
  ...MICROPOROSO,
  ...MICROPOROSO_METRO,
  ...CARTONES,
  ...PEGAMENTOS,
  ...BOLSAS,
  ...ACCESORIOS,
  ...ACABADOS,
]);

export function obtenerProducto(slug: string): Producto | undefined {
  return PRODUCTOS.find((p) => p.slug === slug);
}

export const ETIQUETA_UNIDAD: Record<UnidadVenta, string> = {
  docena: "Docena",
  plancha: "Plancha",
  unidad: "Unidad",
  millar: "Millar",
  metro: "Metro",
  rollo: "Rollo",
  kilo: "Kilo",
  caja: "Caja",
};

const PLURAL_UNIDAD: Record<UnidadVenta, string> = {
  docena: "docenas",
  plancha: "planchas",
  unidad: "unidades",
  millar: "millares",
  metro: "metros",
  rollo: "rollos",
  kilo: "kilos",
  caja: "cajas",
};

/** "docena" / "docenas", "millar" / "millares"… según la cantidad. */
export function palabraUnidad(unidad: UnidadVenta, cantidad: number): string {
  return cantidad === 1 ? ETIQUETA_UNIDAD[unidad].toLowerCase() : PLURAL_UNIDAD[unidad];
}

/** "1 docena", "3 planchas", "2 millares". */
export function nombreUnidad(unidad: UnidadVenta, cantidad: number): string {
  return `${cantidad} ${palabraUnidad(unidad, cantidad)}`;
}
