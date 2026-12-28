import { nombreProducto } from "@/data/muestras";
import { revalidatePath } from "next/cache";
import { validarEdicionProducto } from "@/domain/producto-catalogo";
import { anotar } from "@/lib/panel-actividad";
import { editarProducto, obtenerProductoAdmin } from "@/lib/productos-repo";
import { leerJson, rechazoMutacionPanel, registrarError } from "@/lib/seguridad-api";

/** Cambia el nombre, la medida y el detalle de un producto, o lo oculta o muestra en el sitio. */
export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const rechazo = await rechazoMutacionPanel(request);
  if (rechazo) return rechazo;
  const { slug } = await params;

  try {
    const actual = await obtenerProductoAdmin(slug);
    if (!actual) return Response.json({ error: "No existe ese producto." }, { status: 404 });
    const r = validarEdicionProducto(await leerJson(request, 4_000), actual.categoria);
    if (!r.ok) return Response.json({ error: r.error }, { status: 422 });
    if (!(await editarProducto(slug, r.valor))) {
      return Response.json({ error: "No existe ese producto." }, { status: 404 });
    }
    try {
      revalidatePath("/", "layout");
    } catch (e) {
      registrarError("No se pudo refrescar el sitio tras editar un producto", e);
    }
    const hecho =
      actual.activo !== r.valor.activo ? (r.valor.activo ? "Volvió a mostrar" : "Ocultó del sitio") : "Editó";
    await anotar(request, `${hecho} ${nombreProducto(actual)}`);
    return Response.json({ ok: true });
  } catch (e) {
    registrarError("No se pudo editar el producto", e);
    return Response.json({ error: "No pudimos guardar. Inténtalo otra vez." }, { status: 500 });
  }
}
