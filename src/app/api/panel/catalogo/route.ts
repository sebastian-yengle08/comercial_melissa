import { nombreProducto } from "@/data/muestras";
import { revalidatePath } from "next/cache";
import { validarProductoNuevo } from "@/domain/producto-catalogo";
import { anotar } from "@/lib/panel-actividad";
import { crearProducto, leerCatalogoAdmin } from "@/lib/productos-repo";
import { leerJson, rechazoMutacionPanel, registrarError } from "@/lib/seguridad-api";

/** Agrega un producto nuevo al catálogo. Todo se valida aquí; el navegador no decide nada. */
export async function POST(request: Request) {
  const rechazo = await rechazoMutacionPanel(request);
  if (rechazo) return rechazo;

  try {
    const existentes = new Set((await leerCatalogoAdmin()).map((p) => p.slug));
    const r = validarProductoNuevo(await leerJson(request, 4_000), existentes);
    if (!r.ok) return Response.json({ error: r.error }, { status: 422 });
    if (!(await crearProducto(r.valor))) {
      return Response.json({ error: "Ya existe un producto con ese nombre." }, { status: 409 });
    }
    try {
      revalidatePath("/", "layout");
    } catch (e) {
      registrarError("No se pudo refrescar el sitio tras crear un producto", e);
    }
    await anotar(request, `Creó el producto ${nombreProducto(r.valor)}`);
    return Response.json({ slug: r.valor.slug }, { status: 201 });
  } catch (e) {
    registrarError("No se pudo crear el producto", e);
    return Response.json({ error: "No pudimos guardar. Inténtalo otra vez." }, { status: 500 });
  }
}
