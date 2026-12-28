import { validarClaveNueva } from "@/domain/clave";
import { anotar } from "@/lib/panel-actividad";
import { VENTANA_MS } from "@/lib/panel-auth";
import { cookieSesion, DURACION_SESION } from "@/lib/panel-cookie";
import { claveVigenteCorrecta, guardarClave, leerAcceso, nuevaSesion, panelAutorizado } from "@/lib/panel-clave";
import { intentosAgotados, registrarFallo } from "@/lib/panel-fallos";
import { direccionDe, excedeLimite, leerJson, rechazoMutacionPanel, registrarError } from "@/lib/seguridad-api";

/** Si la dueña ya eligió su propia clave y cuándo la cambió por última vez (nunca la clave). */
export async function GET(request: Request) {
  if (!(await panelAutorizado(request))) return Response.json({ error: "No autorizado." }, { status: 401 });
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
  const rechazo = await rechazoMutacionPanel(request);
  if (rechazo) return rechazo;

  // los fallos aquí cuentan aparte del login, pero con el mismo tope
  const quien = `clave:${direccionDe(request)}`;
  if (excedeLimite("cambiar-clave", quien, 15, VENTANA_MS) || (await intentosAgotados(quien))) {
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
    await anotar(request, "Cambió la clave del panel");
    return Response.json(
      { ok: true, actualizado: new Date().toISOString() },
      { headers: { "Set-Cookie": cookieSesion((await nuevaSesion()) ?? "", DURACION_SESION) } },
    );
  } catch (e) {
    registrarError("No se pudo cambiar la clave del panel", e);
    return Response.json({ error: "No pudimos guardar la clave. Inténtalo otra vez." }, { status: 500 });
  }
}
