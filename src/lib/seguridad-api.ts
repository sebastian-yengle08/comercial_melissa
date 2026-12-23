import "server-only";
import { panelAutorizado } from "./panel-clave";

/**
 * Comprobaciones comunes de las rutas de la API:
 * - que una petición que cambia datos venga de nuestro propio sitio (además de la cookie SameSite=Strict),
 * - que el cuerpo tenga un tope de tamaño aunque llegue por partes,
 * - que un error se registre sin volcar el objeto entero (puede traer datos de pedidos).
 */

/** Una petición con cabecera Origin solo pasa si es del mismo sitio. Sin Origin (curl, servidor) pasa: no es un navegador. */
export function origenPermitido(request: Request): boolean {
  const origen = request.headers.get("origin");
  if (!origen) return true;
  const sitio = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return !!sitio && new URL(origen).host === sitio;
  } catch {
    return false;
  }
}

/** Respuesta de rechazo para una acción del panel que cambia datos, o null si puede seguir. */
export async function rechazoMutacionPanel(request: Request): Promise<Response | null> {
  if (!(await panelAutorizado(request))) return Response.json({ error: "No autorizado." }, { status: 401 });
  if (!origenPermitido(request)) return Response.json({ error: "Origen no permitido." }, { status: 403 });
  return null;
}

/** Lee el cuerpo entero. Devuelve null si está vacío o pasa del tope (se corta la lectura sin guardar el resto). */
export async function leerBytes(request: Request, maxBytes: number): Promise<Buffer | null> {
  const declarado = Number(request.headers.get("content-length") ?? 0);
  if (declarado > maxBytes) return null;
  const lector = request.body?.getReader();
  if (!lector) return null;
  const trozos: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await lector.cancel().catch(() => {});
      return null;
    }
    trozos.push(value);
  }
  return total > 0 ? Buffer.concat(trozos) : null;
}

/** Lee el cuerpo como JSON. Devuelve null si no es JSON válido o pasa del tope (se corta la lectura). */
export async function leerJson(request: Request, maxBytes = 10_000): Promise<unknown | null> {
  const bytes = await leerBytes(request, maxBytes);
  if (!bytes) return null;
  try {
    return JSON.parse(bytes.toString("utf8"));
  } catch {
    return null;
  }
}

/** Dirección del visitante: en Vercel la plataforma fija x-forwarded-for y el primer valor es la real. */
export function direccionDe(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
}

const gl = globalThis as unknown as { __limites?: Map<string, number[]> };

/**
 * Límite de peticiones por dirección: devuelve true si `quien` ya hizo `max` en la última ventana.
 * Cuenta por proceso: no frena a un ataque enorme, pero corta el abuso sencillo (un script en bucle).
 */
export function excedeLimite(nombre: string, quien: string, max: number, ventanaMs: number, ahora = Date.now()): boolean {
  const mapa = (gl.__limites ??= new Map<string, number[]>());
  const clave = `${nombre}:${quien}`;
  const recientes = (mapa.get(clave) ?? []).filter((t) => ahora - t < ventanaMs);
  if (recientes.length >= max) {
    mapa.set(clave, recientes);
    return true;
  }
  mapa.set(clave, [...recientes, ahora]);
  // limpieza: sin esto el mapa crecería con cada dirección distinta
  if (mapa.size > 5000) {
    for (const [k, v] of mapa) if (v.every((t) => ahora - t >= ventanaMs)) mapa.delete(k);
  }
  return false;
}

/** Registra un fallo con su contexto, sin volcar el objeto del error (puede incluir datos del pedido). */
export function registrarError(contexto: string, e: unknown): void {
  const detalle = e instanceof Error ? `${e.name}: ${e.message}` : "error desconocido";
  console.error(`${contexto} (${detalle})`);
}
