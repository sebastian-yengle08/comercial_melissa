import { resumir } from "@/domain/consultas";
import { nombreProducto } from "@/data/muestras";
import { leerToques } from "@/lib/consultas";
import { panelAutorizado } from "@/lib/panel-clave";
import { leerCatalogoAdmin } from "@/lib/productos-repo";
import { registrarError } from "@/lib/seguridad-api";

const DIA_MS = 86_400_000;

/** Resumen de los toques a WhatsApp de los últimos 30 días, con el nombre de cada producto. */
export async function GET(request: Request) {
  if (!(await panelAutorizado(request))) return Response.json({ error: "No autorizado." }, { status: 401 });
  try {
    const ahora = Date.now();
    // 31 días atrás para cubrir el día de Lima más antiguo completo
    const filas = await leerToques(new Date(ahora - 31 * DIA_MS));
    const NOMBRES = new Map((await leerCatalogoAdmin()).map((p) => [p.slug, nombreProducto(p)]));
    const r = resumir(filas, ahora);
    return Response.json({
      resumen: { ...r, productos: r.productos.map((p) => ({ ...p, nombre: NOMBRES.get(p.slug) ?? p.slug })) },
    });
  } catch (e) {
    registrarError("No se pudo leer el resumen de consultas", e);
    return Response.json({ error: "No pudimos cargar las consultas." }, { status: 500 });
  }
}
