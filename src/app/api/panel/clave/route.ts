import { validarClaveNueva } from "@/domain/clave";
import { panelAutorizado } from "@/lib/panel-auth";
import { claveVigenteCorrecta, guardarClave, leerAcceso } from "@/lib/panel-clave";
import { intentosAgotados, registrarFallo } from "@/lib/panel-fallos";
import { direccionDe, leerJson, rechazoMutacionPanel, registrarError } from "@/lib/seguridad-api";

/** Si la dueña ya eligió su propia clave y cuándo la cambió por última vez (nunca la clave). */
export async function GET(request: Request) {
  if (!panelAutorizado(request)) return Response.json({ error: "No autorizado." }, { status: 401 });
  try {
    const a = await leerAcceso();
    return Response.json({ propia: a !== null, actualizado: a?.actualizado ?? null });
  } catch (e) {
    registrarError("No se pudo leer el estado de la clave", e);
    return Response.json({ error: "No pudimos cargar los datos." }, { status: 500 });
  }
}

/** Cambia la clave. Exige la actual (aunque ya haya sesión) y frena los intentos fallidos como el login. */
export async function PUT(request: Request) {
  const rechazo = rechazoMutacionPanel(request);
  if (rechazo) return rechazo;

  // los fallos aquí cuentan aparte del login, pero con el mismo tope
  const quien = `clave:${direccionDe(request)}`;
  if (await intentosAgotados(quien)) {
    return Response.json({ error: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo." }, { status: 429 });
  }

  const c = (await leerJson(request, 2_000)) as { actual?: unknown; nueva?: unknown } | null;
  try {
    if (!(await claveVigenteCorrecta(c?.actual))) {
      await registrarFallo(quien);
      return Response.json({ error: "La clave actual no es correcta." }, { status: 401 });
    }
    const v = validarClaveNueva(c?.nueva, c?.actual);
    if (!v.ok) return Response.json({ error: v.error }, { status: 422 });
    await guardarClave(v.valor);
    return Response.json({ ok: true, actualizado: new Date().toISOString() });
  } catch (e) {
    registrarError("No se pudo cambiar la clave del panel", e);
    return Response.json({ error: "No pudimos guardar la clave. Inténtalo otra vez." }, { status: 500 });
  }
}
