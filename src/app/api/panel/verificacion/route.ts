import { anotar } from "@/lib/panel-actividad";
import { VENTANA_MS } from "@/lib/panel-auth";
import { activarDosPasos, desactivarDosPasos, leerDosPasos, usarCodigo } from "@/lib/panel-2fa";
import { claveVigenteCorrecta, nuevaSesion, panelAutorizado } from "@/lib/panel-clave";
import { cookieSesion, DURACION_SESION } from "@/lib/panel-cookie";
import { intentosAgotados, registrarFallo } from "@/lib/panel-fallos";
import { direccionDe, excedeLimite, leerJson, rechazoMutacionPanel, registrarError } from "@/lib/seguridad-api";
import { enlaceApp, pasoDelCodigo, secretoNuevo, secretoValido } from "@/lib/totp";

/** Si la verificación en dos pasos está activada (nunca la llave ni los códigos). */
export async function GET(request: Request) {
  if (!(await panelAutorizado(request))) return Response.json({ error: "No autorizado." }, { status: 401 });
  try {
    const d = await leerDosPasos();
    return Response.json({ activa: d !== null, desde: d?.activado ?? null, respaldos: d?.respaldos.length ?? 0 });
  } catch (e) {
    registrarError("No se pudo leer la verificación en dos pasos", e);
    return Response.json({ error: "No pudimos cargar los datos." }, { status: 500 });
  }
}

/** Preparar, confirmar o desactivar. Todo pide la clave, aunque ya haya sesión. */
export async function POST(request: Request) {
  const rechazo = await rechazoMutacionPanel(request);
  if (rechazo) return rechazo;

  const quien = `clave:${direccionDe(request)}`;
  if (excedeLimite("verificacion", quien, 20, VENTANA_MS) || (await intentosAgotados(quien))) {
    return Response.json({ error: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo." }, { status: 429 });
  }
  const c = (await leerJson(request, 2_000)) as Record<string, unknown> | null;
  const fallo = async (error: string) => {
    await registrarFallo(quien);
    return Response.json({ error }, { status: 401 });
  };
  // la sesión nueva sustituye a la actual: activar o desactivar cierra las demás
  const conSesion = async (cuerpo: object) =>
    Response.json(cuerpo, { headers: { "Set-Cookie": cookieSesion((await nuevaSesion()) ?? "", DURACION_SESION) } });

  try {
    if (!(await claveVigenteCorrecta(c?.clave))) return await fallo("La clave no es correcta.");
    const actual = await leerDosPasos();

    if (c?.accion === "desactivar") {
      if (!actual) return Response.json({ error: "No está activada." }, { status: 409 });
      if (!(await usarCodigo(actual, c.codigo))) return await fallo("El código no es correcto.");
      await desactivarDosPasos();
      await anotar(request, "Desactivó el código del teléfono");
      return await conSesion({ ok: true });
    }
    if (actual) return Response.json({ error: "Ya está activada." }, { status: 409 });
    if (c?.accion === "preparar") {
      const secreto = secretoNuevo();
      return Response.json({ secreto, enlace: enlaceApp(secreto) });
    }
    if (c?.accion === "confirmar" && secretoValido(c.secreto)) {
      const paso = pasoDelCodigo(c.secreto, String(c.codigo ?? "").replace(/\s/g, ""));
      if (paso === null) return await fallo("El código no es correcto. Revisa que la hora del teléfono esté bien.");
      const codigos = await activarDosPasos(c.secreto, paso);
      await anotar(request, "Activó el código del teléfono");
      return await conSesion({ codigos });
    }
    return Response.json({ error: "No entendimos el pedido." }, { status: 400 });
  } catch (e) {
    registrarError("No se pudo cambiar la verificación en dos pasos", e);
    return Response.json({ error: "No pudimos guardar. Inténtalo otra vez." }, { status: 500 });
  }
}
