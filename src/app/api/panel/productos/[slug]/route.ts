import { nombreProducto } from "@/data/muestras";
import { validarIdOpcional, validarStock } from "@/domain/inventario";
import { anotar } from "@/lib/panel-actividad";
import { repoCatalogo } from "@/lib/catalogo-repo";
import { obtenerProductoAdmin } from "@/lib/productos-repo";
import { leerJson, rechazoMutacionPanel, registrarError } from "@/lib/seguridad-api";

/** Guarda la marca, la gama y el stock de un producto. Stock vacío = no se controla. */
export async function PATCH(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const rechazo = await rechazoMutacionPanel(request);
  if (rechazo) return rechazo;
  const { slug } = await params;
  const producto = await obtenerProductoAdmin(slug);
  if (!producto) return Response.json({ error: "No existe ese producto." }, { status: 404 });

  const c = (await leerJson(request)) as { marcaId?: unknown; gamaId?: unknown; stock?: unknown } | null;
  const marca = validarIdOpcional(c?.marcaId);
  const gama = validarIdOpcional(c?.gamaId);
  const stock = validarStock(c?.stock);
  if (!marca.ok) return Response.json({ error: marca.error }, { status: 422 });
  if (!gama.ok) return Response.json({ error: gama.error }, { status: 422 });
  if (!stock.ok) return Response.json({ error: stock.error }, { status: 422 });

  try {
    const r = await repoCatalogo().guardarAjuste(slug, {
      marcaId: marca.valor,
      gamaId: gama.valor,
      stock: stock.valor,
    });
    if (r.ok) await anotar(request, `Cambió marca, gama o stock de ${nombreProducto(producto)}`);
    return r.ok ? Response.json({ ajuste: r.valor }) : Response.json({ error: r.error }, { status: 422 });
  } catch (e) {
    registrarError("No se pudo guardar el producto", e);
    return Response.json({ error: "No pudimos guardar. Inténtalo otra vez." }, { status: 500 });
  }
}
