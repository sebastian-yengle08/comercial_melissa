import "server-only";
import { panelAutorizado } from "./panel-auth";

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
export function rechazoMutacionPanel(request: Request): Response | null {
  if (!panelAutorizado(request)) return Response.json({ error: "No autorizado." }, { status: 401 });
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

/** Registra un fallo con su contexto, sin volcar el objeto del error (puede incluir datos del pedido). */
export function registrarError(contexto: string, e: unknown): void {
  const detalle = e instanceof Error ? `${e.name}: ${e.message}` : "error desconocido";
  console.error(`${contexto} (${detalle})`);
}
