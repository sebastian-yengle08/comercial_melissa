import { panelConfigurado, VENTANA_MS } from "@/lib/panel-auth";
import { claveVigenteCorrecta, nuevaSesion } from "@/lib/panel-clave";
import { cookieSesion, DURACION_SESION } from "@/lib/panel-cookie";
import { intentosAgotados, registrarFallo } from "@/lib/panel-fallos";
import { direccionDe, excedeLimite, leerJson, origenPermitido, registrarError } from "@/lib/seguridad-api";

/** Entrar al panel con la clave. */
export async function POST(request: Request) {
  if (!panelConfigurado()) {
    return Response.json({ error: "El panel todavía no está activado." }, { status: 503 });
  }
  if (!origenPermitido(request)) return Response.json({ error: "Origen no permitido." }, { status: 403 });
  // en Vercel la plataforma fija esta cabecera; el primer valor es la dirección del visitante
  const quien = direccionDe(request);
  if (excedeLimite("entrar", quien, 15, VENTANA_MS) || (await intentosAgotados(quien))) {
    return Response.json(
      { error: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo." },
      { status: 429 },
    );
  }
  const cuerpo = (await leerJson(request, 2_000)) as { clave?: unknown } | null;
  let correcta: boolean;
  try {
    correcta = await claveVigenteCorrecta(cuerpo?.clave);
  } catch (e) {
    // sin poder consultar la clave guardada no se adivina: se cierra el paso
    registrarError("No se pudo comprobar la clave del panel", e);
    return Response.json({ error: "No pudimos comprobar la clave. Inténtalo en un momento." }, { status: 503 });
  }
  if (!correcta) {
    await registrarFallo(quien);
    return Response.json({ error: "La clave no es correcta." }, { status: 401 });
  }
  return Response.json(
    { ok: true },
    { headers: { "Set-Cookie": cookieSesion((await nuevaSesion()) ?? "", DURACION_SESION) } },
  );
}

/** Salir del panel. */
export async function DELETE(request: Request) {
  if (!origenPermitido(request)) return Response.json({ error: "Origen no permitido." }, { status: 403 });
  return Response.json({ ok: true }, { headers: { "Set-Cookie": cookieSesion("", 0) } });
}
