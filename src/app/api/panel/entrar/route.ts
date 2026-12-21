import { COOKIE_PANEL, panelConfigurado, tokenPanel } from "@/lib/panel-auth";
import { claveVigenteCorrecta } from "@/lib/panel-clave";
import { intentosAgotados, registrarFallo } from "@/lib/panel-fallos";
import { direccionDe, leerJson, origenPermitido, registrarError } from "@/lib/seguridad-api";

const OCHO_HORAS = 8 * 60 * 60;

function cookie(valor: string, maxAge: number): string {
  const seguro = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_PANEL}=${valor}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${seguro}`;
}

/** Entrar al panel con la clave. */
export async function POST(request: Request) {
  if (!panelConfigurado()) {
    return Response.json({ error: "El panel todavía no está activado." }, { status: 503 });
  }
  if (!origenPermitido(request)) return Response.json({ error: "Origen no permitido." }, { status: 403 });
  // en Vercel la plataforma fija esta cabecera; el primer valor es la dirección del visitante
  const quien = direccionDe(request);
  if (await intentosAgotados(quien)) {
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
    { headers: { "Set-Cookie": cookie(tokenPanel() as string, OCHO_HORAS) } },
  );
}

/** Salir del panel. */
export async function DELETE() {
  return Response.json({ ok: true }, { headers: { "Set-Cookie": cookie("", 0) } });
}
