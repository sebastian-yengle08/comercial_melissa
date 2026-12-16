import { nombresDeMarcas } from "@/domain/inventario";
import { repoCatalogo } from "@/lib/catalogo-repo";
import { registrarError } from "@/lib/seguridad-api";

/**
 * Nombres de las marcas que gestiona la dueña en el panel. Es lo único que se publica:
 * sin ids, sin productos y sin cantidades de stock.
 */
export async function GET() {
  try {
    const marcas = nombresDeMarcas(await repoCatalogo().listar("marcas"));
    return Response.json({ marcas }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    registrarError("No se pudo leer la lista de marcas", e);
    // sin datos el selector ofrece "Sin preferencia de marca": la compra no se bloquea
    return Response.json({ marcas: [] }, { headers: { "Cache-Control": "no-store" } });
  }
}
