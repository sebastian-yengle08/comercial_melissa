import { revalidatePath } from "next/cache";
import { nombreProducto } from "@/data/muestras";
import { FOTO_MAX_BYTES } from "@/domain/inventario";
import { anotar } from "@/lib/panel-actividad";
import { repoCatalogo } from "@/lib/catalogo-repo";
import { procesarFoto } from "@/lib/foto";
import { obtenerProductoAdmin } from "@/lib/productos-repo";
import { leerBytes, rechazoMutacionPanel, registrarError } from "@/lib/seguridad-api";

/** La portada y "Armar docena" también muestran estas fotos: se rehacen en la próxima visita. */
function refrescarSitio() {
  try {
    revalidatePath("/", "layout");
  } catch (e) {
    registrarError("No se pudo refrescar el sitio tras cambiar una foto", e);
  }
}

/** Sube la foto de un producto: el cuerpo es la imagen tal cual. Reemplaza la anterior. */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const rechazo = await rechazoMutacionPanel(request);
  if (rechazo) return rechazo;
  const { slug } = await params;
  const producto = await obtenerProductoAdmin(slug);
  if (!producto) return Response.json({ error: "No existe ese producto." }, { status: 404 });

  const bytes = await leerBytes(request, FOTO_MAX_BYTES);
  if (!bytes) {
    return Response.json({ error: "La foto pesa demasiado o llegó vacía. Prueba con otra." }, { status: 413 });
  }
  const foto = await procesarFoto(bytes);
  if (!foto.ok) return Response.json({ error: foto.error }, { status: 422 });

  try {
    const repo = repoCatalogo();
    const url = await repo.subirFoto(slug, foto.valor);
    await repo.guardarFoto(slug, url);
    refrescarSitio();
    await anotar(request, `Subió una foto de ${nombreProducto(producto)}`);
    return Response.json({ fotoUrl: url });
  } catch (e) {
    registrarError("No se pudo guardar la foto", e);
    return Response.json({ error: "No pudimos guardar la foto. Inténtalo otra vez." }, { status: 500 });
  }
}

/** Quita la foto subida desde el panel; el producto vuelve a su foto del catálogo, si tenía. */
export async function DELETE(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const rechazo = await rechazoMutacionPanel(request);
  if (rechazo) return rechazo;
  const { slug } = await params;
  const producto = await obtenerProductoAdmin(slug);
  if (!producto) return Response.json({ error: "No existe ese producto." }, { status: 404 });
  try {
    await repoCatalogo().guardarFoto(slug, null);
    refrescarSitio();
    await anotar(request, `Quitó la foto de ${nombreProducto(producto)}`);
    // la foto que queda a la vista: la del catálogo, si el producto tenía
    return Response.json({ fotoUrl: producto.fotoUrl });
  } catch (e) {
    registrarError("No se pudo quitar la foto", e);
    return Response.json({ error: "No pudimos quitar la foto. Inténtalo otra vez." }, { status: 500 });
  }
}
