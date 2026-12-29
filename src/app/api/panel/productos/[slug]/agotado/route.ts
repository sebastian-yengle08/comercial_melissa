import { nombreProducto } from "@/data/muestras";
import { validarAgotado } from "@/domain/inventario";
import { anotar } from "@/lib/panel-actividad";
import { repoCatalogo } from "@/lib/catalogo-repo";
import { obtenerProductoAdmin } from "@/lib/productos-repo";
import { leerJson, rechazoMutacionPanel, registrarError } from "@/lib/seguridad-api";

/** Marca o desmarca un producto como agotado a mano (sirve aunque no se controle el stock). */
export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const rechazo = await rechazoMutacionPanel(request);
  if (rechazo) return rechazo;
  const { slug } = await params;
  const producto = await obtenerProductoAdmin(slug);
  if (!producto) return Response.json({ error: "No existe ese producto." }, { status: 404 });

  const c = (await leerJson(request, 1_000)) as { agotado?: unknown } | null;
  const agotado = validarAgotado(c?.agotado);
  if (!agotado.ok) return Response.json({ error: agotado.error }, { status: 422 });

  try {
    await repoCatalogo().marcarAgotado(slug, agotado.valor);
    await anotar(request, `Marcó ${agotado.valor ? "agotado" : "disponible"} ${nombreProducto(producto)}`);
    return Response.json({ agotado: agotado.valor });
  } catch (e) {
    registrarError("No se pudo marcar el producto", e);
    return Response.json({ error: "No pudimos guardar. Inténtalo otra vez." }, { status: 500 });
  }
}
