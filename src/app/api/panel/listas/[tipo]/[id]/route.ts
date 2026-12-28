import { esLista } from "@/domain/inventario";
import { anotar } from "@/lib/panel-actividad";
import { repoCatalogo } from "@/lib/catalogo-repo";
import { leerJson, rechazoMutacionPanel, registrarError } from "@/lib/seguridad-api";

type Ctx = { params: Promise<{ tipo: string; id: string }> };

function idValido(id: string): number | null {
  return /^\d{1,15}$/.test(id) && Number(id) > 0 ? Number(id) : null;
}

/** Cambia el nombre de una marca o gama. */
export async function PATCH(request: Request, { params }: Ctx) {
  const rechazo = await rechazoMutacionPanel(request);
  if (rechazo) return rechazo;
  const { tipo, id } = await params;
  const n = idValido(id);
  if (!esLista(tipo) || n === null) return Response.json({ error: "No existe." }, { status: 404 });
  const cuerpo = (await leerJson(request)) as { nombre?: string } | null;
  try {
    const r = await repoCatalogo().renombrar(tipo, n, cuerpo?.nombre as string);
    if (r.ok) await anotar(request, `Renombró una ${tipo === "marcas" ? "marca" : "gama"} a ${r.valor.nombre}`);
    return r.ok ? Response.json({ item: r.valor }) : Response.json({ error: r.error }, { status: 422 });
  } catch (e) {
    registrarError("No se pudo renombrar", e);
    return Response.json({ error: "No pudimos guardar. Inténtalo otra vez." }, { status: 500 });
  }
}

/** Quita una marca o gama; los productos que la usaban quedan sin asignar. */
export async function DELETE(request: Request, { params }: Ctx) {
  const rechazo = await rechazoMutacionPanel(request);
  if (rechazo) return rechazo;
  const { tipo, id } = await params;
  const n = idValido(id);
  if (!esLista(tipo) || n === null) return Response.json({ error: "No existe." }, { status: 404 });
  try {
    const quitado = await repoCatalogo().eliminar(tipo, n);
    if (quitado) await anotar(request, `Quitó una ${tipo === "marcas" ? "marca" : "gama"}`);
    return quitado ? Response.json({ ok: true }) : Response.json({ error: "Ya no existe." }, { status: 404 });
  } catch (e) {
    registrarError("No se pudo quitar", e);
    return Response.json({ error: "No pudimos quitarlo. Inténtalo otra vez." }, { status: 500 });
  }
}
