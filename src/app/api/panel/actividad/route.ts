import { leerActividad } from "@/lib/panel-actividad";
import { panelAutorizado } from "@/lib/panel-clave";
import { registrarError } from "@/lib/seguridad-api";

/** Lo que se hizo en el panel. Solo con sesión; no hay forma de editarlo ni borrarlo desde aquí. */
export async function GET(request: Request) {
  if (!(await panelAutorizado(request))) return Response.json({ error: "No autorizado." }, { status: 401 });
  try {
    return Response.json({ items: await leerActividad() }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    registrarError("No se pudo leer la actividad del panel", e);
    return Response.json({ error: "No pudimos cargar la actividad." }, { status: 500 });
  }
}
