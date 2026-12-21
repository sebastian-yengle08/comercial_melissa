import { validarToque } from "@/domain/consultas";
import { registrarToque } from "@/lib/consultas";
import { leerCatalogo } from "@/lib/productos-repo";
import { direccionDe, excedeLimite, leerJson, origenPermitido, registrarError } from "@/lib/seguridad-api";

/**
 * Cuenta un toque a un botón de WhatsApp. Pública, pero acotada: mismo origen, cuerpo diminuto,
 * lista cerrada de páginas, producto solo si existe y tope por visitante. No guarda IP ni nada personal.
 */
export async function POST(request: Request) {
  if (!origenPermitido(request)) return Response.json({ error: "Origen no permitido." }, { status: 403 });
  // la IP solo sirve para el tope en memoria; no se guarda
  if (excedeLimite("toque-wa", direccionDe(request), 40, 10 * 60_000)) {
    return Response.json({ error: "Demasiados intentos." }, { status: 429 });
  }
  const slugs = new Set((await leerCatalogo()).map((p) => p.slug));
  const r = validarToque(await leerJson(request, 500), slugs);
  if (!r.ok) return Response.json({ error: r.error }, { status: 422 });
  try {
    await registrarToque(r.valor);
  } catch (e) {
    registrarError("No se pudo contar un toque de WhatsApp", e);
  }
  return new Response(null, { status: 204 });
}
