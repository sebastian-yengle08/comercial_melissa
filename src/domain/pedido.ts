/**
 * Validación del pedido. Corre en el SERVIDOR: lo que manda el navegador
 * (precios incluidos, si los hubiera) no se cree; se revisa todo y los precios
 * se calculan aquí a partir del catálogo.
 */
import { nombreProducto, type Producto } from "@/data/muestras";
import { TAPILLAS, type Composicion, validarComposicion } from "./docena";
import { subtotalLinea, totalPedido, type Centimos } from "./precios";

export const ENTREGAS = ["recojo", "envio"] as const;
export type Entrega = (typeof ENTREGAS)[number];
export const ETIQUETA_ENTREGA: Record<Entrega, string> = {
  recojo: "Recojo en tienda",
  envio: "Envío a mi dirección",
};

export const PAGOS = ["yape", "tarjeta", "transferencia"] as const;
export type Pago = (typeof PAGOS)[number];
export const ETIQUETA_PAGO: Record<Pago, string> = {
  yape: "Yape",
  tarjeta: "Tarjeta",
  transferencia: "Transferencia",
};

export type LineaPedido = {
  slug: string;
  cantidad: number;
  composicion?: Composicion;
  tapilla?: string;
  /** solo huellas: marca elegida (o SIN_PREFERENCIA_MARCA); `cantidad` son docenas */
  marca?: string;
  precioUnitarioCentimos: Centimos | null;
  subtotalCentimos: Centimos | null;
};

export type PedidoValido = {
  nombre: string;
  telefono: string;
  entrega: Entrega;
  direccion: string | null;
  pago: Pago;
  lineas: LineaPedido[];
  totalCentimos: Centimos | null;
};

export type CampoPedido = "nombre" | "telefono" | "entrega" | "direccion" | "pago" | "lineas";
export type ErroresPedido = Partial<Record<CampoPedido, string>>;
export type ResultadoPedido =
  | { ok: true; pedido: PedidoValido }
  | { ok: false; errores: ErroresPedido };

const MAX_LINEAS = 50;
const MAX_CANTIDAD = 999;
/** Tope razonable de docenas de huella en una sola línea. */
export const MAX_DOCENAS_HUELLA = 100;
export const MAX_MARCA = 40;
export const SIN_PREFERENCIA_MARCA = "Sin preferencia de marca";

/** Cantidad máxima por línea según el producto (docenas de huella tienen un tope menor). */
export function cantidadMaxima(p: Pick<Producto, "categoria">): number {
  return p.categoria === "huellas" ? MAX_DOCENAS_HUELLA : MAX_CANTIDAD;
}

/**
 * Marca de una huella: texto limpio de 1 a 40 caracteres, sin caracteres de control
 * ni signos < >. Devuelve null si falta o es demasiado larga (no se recorta en silencio).
 */
export function sanearMarca(x: unknown): string | null {
  if (typeof x !== "string") return null;
  const m = x
    .replace(/[\p{C}<>]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  return m.length >= 1 && m.length <= MAX_MARCA ? m : null;
}

function texto(x: unknown): string {
  return typeof x === "string" ? x.replace(/\s+/g, " ").trim() : "";
}

/** Celular peruano: 9 dígitos que empiezan con 9. Acepta "+51", espacios y guiones. */
export function normalizarTelefono(x: unknown): string | null {
  if (typeof x !== "string") return null;
  let d = x.replace(/[\s\-().]/g, "");
  if (d.startsWith("+51")) d = d.slice(3);
  else if (d.startsWith("0051")) d = d.slice(4);
  return /^9\d{8}$/.test(d) ? d : null;
}

function esObjeto(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

export function validarPedido(
  entrada: unknown,
  buscar: (slug: string) => Producto | undefined,
): ResultadoPedido {
  const errores: ErroresPedido = {};
  const e = esObjeto(entrada) ? entrada : {};

  const nombre = texto(e.nombre);
  if (nombre.length < 2 || nombre.length > 80) errores.nombre = "Escribe tu nombre.";

  const telefono = normalizarTelefono(e.telefono);
  if (!telefono) errores.telefono = "Escribe tu celular de 9 dígitos, por ejemplo 987 654 321.";

  const entrega = ENTREGAS.find((x) => x === e.entrega);
  if (!entrega) errores.entrega = "Elige cómo recibes tu pedido.";

  let direccion: string | null = null;
  if (entrega === "envio") {
    direccion = texto(e.direccion);
    if (direccion.length < 5 || direccion.length > 160) {
      errores.direccion = "Escribe la dirección donde lo enviamos.";
    }
  }

  const pago = PAGOS.find((x) => x === e.pago);
  if (!pago) errores.pago = "Elige cómo vas a pagar.";

  const lineas: LineaPedido[] = [];
  const crudas = Array.isArray(e.lineas) ? e.lineas : [];
  if (crudas.length === 0 || crudas.length > MAX_LINEAS) {
    errores.lineas = "Tu pedido está vacío.";
  } else {
    for (const c of crudas) {
      const l = esObjeto(c) ? c : {};
      const p = typeof l.slug === "string" ? buscar(l.slug) : undefined;
      const cantidad = l.cantidad;
      if (
        !p ||
        typeof cantidad !== "number" ||
        !Number.isSafeInteger(cantidad) ||
        cantidad < 1 ||
        cantidad > cantidadMaxima(p)
      ) {
        errores.lineas = "Hay un producto del pedido que ya no está disponible. Revisa tu pedido.";
        break;
      }

      let composicion: Composicion | undefined;
      let tapilla: string | undefined;
      let marca: string | undefined;
      if (p.categoria === "huellas") {
        // la huella se vende por docena completa y por marca: no se arma por pares
        if (l.composicion !== undefined || l.tapilla !== undefined) {
          errores.lineas = "Hay un producto con datos que no corresponden. Revisa tu pedido.";
          break;
        }
        const m = sanearMarca(l.marca);
        if (!m) {
          errores.lineas = `Elige la marca de ${nombreProducto(p)}. Revisa tu pedido.`;
          break;
        }
        marca = m;
      } else if (l.marca !== undefined) {
        errores.lineas = "Hay un producto con datos que no corresponden. Revisa tu pedido.";
        break;
      } else if (p.eje) {
        // la línea es una docena de exactamente 12 pares; `cantidad` son docenas iguales (50 docenas = una línea)
        if (!validarComposicion(l.composicion, p.valoresEje).ok) {
          errores.lineas = `La docena de ${p.modelo || p.slug} no suma 12 pares. Revisa tu pedido.`;
          break;
        }
        composicion = l.composicion as Composicion;
        if (p.categoria === "tacos") {
          const t = TAPILLAS.find((x) => x.id === l.tapilla);
          if (!t) {
            errores.lineas = "Falta elegir la tapilla de un taco. Revisa tu pedido.";
            break;
          }
          tapilla = t.id;
        }
      } else if (l.composicion !== undefined || l.tapilla !== undefined) {
        errores.lineas = "Hay un producto con datos que no corresponden. Revisa tu pedido.";
        break;
      }

      lineas.push({
        slug: p.slug,
        cantidad,
        composicion,
        tapilla,
        ...(marca ? { marca } : {}),
        precioUnitarioCentimos: p.precioCentimos,
        subtotalCentimos: subtotalLinea(p.precioCentimos, cantidad),
      });
    }
  }

  if (Object.keys(errores).length > 0 || !entrega || !pago || !telefono) {
    return { ok: false, errores };
  }
  return {
    ok: true,
    pedido: {
      nombre,
      telefono,
      entrega,
      direccion,
      pago,
      lineas,
      totalCentimos: totalPedido(lineas.map((l) => l.subtotalCentimos)),
    },
  };
}

const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O ni 1/I

/** Código corto para dictar por teléfono: CM-7K4Q9X. */
export function generarCodigoPedido(azar: () => number = Math.random): string {
  let s = "";
  for (let i = 0; i < 6; i++) s += LETRAS[Math.floor(azar() * LETRAS.length)];
  return `CM-${s}`;
}
