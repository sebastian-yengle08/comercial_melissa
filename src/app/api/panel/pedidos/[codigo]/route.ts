import { ESTADOS, type Estado } from "@/domain/estados";
import { anotar } from "@/lib/panel-actividad";
import { repoPedidos } from "@/lib/pedidos-repo";
import { leerJson, rechazoMutacionPanel, registrarError } from "@/lib/seguridad-api";

/** Pasa un pedido al siguiente estado. Solo un paso a la vez. */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ codigo: string }> },
) {
  const rechazo = await rechazoMutacionPanel(request);
  if (rechazo) return rechazo;
  const { codigo } = await params;
  const cuerpo = (await leerJson(request)) as { estado?: unknown } | null;
  const estado = ESTADOS.find((e) => e === cuerpo?.estado) as Estado | undefined;
  if (!estado) return Response.json({ error: "Estado no válido." }, { status: 422 });

  try {
    const r = await repoPedidos().avanzar(codigo, estado);
    if (r.ok) {
      await anotar(request, `Pasó el pedido ${codigo} a ${estado}`);
      return Response.json({ pedido: r.pedido });
    }
    return r.motivo === "no-existe"
      ? Response.json({ error: "No encontramos ese pedido." }, { status: 404 })
      : Response.json(
          { error: "El pedido ya cambió de estado. Actualiza la lista." },
          { status: 409 },
        );
  } catch (e) {
    registrarError("No se pudo cambiar el estado", e);
    return Response.json({ error: "No pudimos cambiar el estado." }, { status: 500 });
  }
}
