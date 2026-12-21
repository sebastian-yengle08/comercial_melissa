import { estaAgotado } from "@/domain/inventario";
import { repoCatalogo } from "@/lib/catalogo-repo";
import { leerCatalogo } from "@/lib/productos-repo";
import { registrarError } from "@/lib/seguridad-api";

/**
 * Lo único del inventario que ve el público: la marca, la gama y si está agotado.
 * Nunca se publican las cantidades de stock.
 */
export type Disponibilidad = {
  marca: string | null;
  gama: string | null;
  agotado: boolean;
  /** foto subida desde el panel; null = el producto usa la de su ficha en el catálogo */
  fotoUrl: string | null;
};

export async function GET() {
  try {
    const repo = repoCatalogo();
    const [ajustes, marcas, gamas, productos] = await Promise.all([
      repo.ajustes(),
      repo.listar("marcas"),
      repo.listar("gamas"),
      leerCatalogo(),
    ]);
    const nombre = (lista: { id: number; nombre: string }[], id: number | null) =>
      lista.find((x) => x.id === id)?.nombre ?? null;

    const datos: Record<string, Disponibilidad> = {};
    for (const p of productos) {
      const a = ajustes[p.slug];
      datos[p.slug] = {
        marca: a ? nombre(marcas, a.marcaId) : null,
        gama: a ? nombre(gamas, a.gamaId) : null,
        agotado: estaAgotado(a),
        fotoUrl: a?.fotoUrl ?? null,
      };
    }
    // caché compartida de unos segundos: miles de visitas no se traducen en miles de consultas a la base
    return Response.json(datos, { headers: { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=60" } });
  } catch (e) {
    registrarError("No se pudo leer la disponibilidad", e);
    // sin datos el catálogo se ve igual: nada aparece como agotado
    return Response.json({}, { status: 200, headers: { "Cache-Control": "no-store" } });
  }
}
