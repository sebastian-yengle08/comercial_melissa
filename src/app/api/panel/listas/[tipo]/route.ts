import { esLista } from "@/domain/inventario";
import { anotar } from "@/lib/panel-actividad";
import { repoCatalogo } from "@/lib/catalogo-repo";
import { panelAutorizado } from "@/lib/panel-clave";
import { leerJson, rechazoMutacionPanel, registrarError } from "@/lib/seguridad-api";

type Ctx = { params: Promise<{ tipo: string }> };

/** Lista las marcas o las gamas. */
export async function GET(request: Request, { params }: Ctx) {
  if (!(await panelAutorizado(request))) return Response.json({ error: "No autorizado." }, { status: 401 });
  const { tipo } = await params;
  if (!esLista(tipo)) return Response.json({ error: "No existe." }, { status: 404 });
  try {
    return Response.json({ items: await repoCatalogo().listar(tipo) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    registrarError("No se pudo leer la lista", e);
    return Response.json({ error: "No pudimos leer la lista." }, { status: 500 });
  }
}

/** Agrega una marca o una gama. */
export async function POST(request: Request, { params }: Ctx) {
  const rechazo = await rechazoMutacionPanel(request);
  if (rechazo) return rechazo;
  const { tipo } = await params;
  if (!esLista(tipo)) return Response.json({ error: "No existe." }, { status: 404 });
  const cuerpo = (await leerJson(request)) as { nombre?: string } | null;
  try {
    const r = await repoCatalogo().crear(tipo, cuerpo?.nombre as string);
    if (r.ok) await anotar(request, `Agregó la ${tipo === "marcas" ? "marca" : "gama"} ${r.valor.nombre}`);
    return r.ok ? Response.json({ item: r.valor }, { status: 201 }) : Response.json({ error: r.error }, { status: 422 });
  } catch (e) {
    registrarError("No se pudo crear", e);
    return Response.json({ error: "No pudimos guardar. Inténtalo otra vez." }, { status: 500 });
  }
}
