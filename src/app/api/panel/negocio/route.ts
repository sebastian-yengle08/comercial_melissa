import { revalidatePath } from "next/cache";
import { validarNegocio } from "@/domain/negocio";
import { anotar } from "@/lib/panel-actividad";
import { guardarNegocio, leerNegocio } from "@/lib/negocio";
import { panelAutorizado } from "@/lib/panel-clave";
import { leerJson, rechazoMutacionPanel, registrarError } from "@/lib/seguridad-api";

/** Datos del negocio tal como están guardados (o los de respaldo del código). */
export async function GET(request: Request) {
  if (!(await panelAutorizado(request))) return Response.json({ error: "No autorizado." }, { status: 401 });
  return Response.json({ negocio: await leerNegocio() });
}

/** Guarda teléfono, dirección, mensaje y horario. Todo se valida aquí; el navegador no decide nada. */
export async function PUT(request: Request) {
  const rechazo = await rechazoMutacionPanel(request);
  if (rechazo) return rechazo;

  const r = validarNegocio(await leerJson(request, 4_000));
  if (!r.ok) return Response.json({ error: r.error }, { status: 422 });

  try {
    await guardarNegocio(r.valor);
    await anotar(request, "Cambió los datos del negocio");
  } catch (e) {
    registrarError("No se pudieron guardar los datos del negocio", e);
    return Response.json({ error: "No pudimos guardar. Inténtalo otra vez." }, { status: 500 });
  }
  // el cambio se ve en todo el sitio al instante, sin esperar al refresco de cada minuto
  try {
    revalidatePath("/", "layout");
  } catch (e) {
    registrarError("No se pudo refrescar el sitio tras guardar el negocio", e);
  }
  return Response.json({ negocio: r.valor });
}
