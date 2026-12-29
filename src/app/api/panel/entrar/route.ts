import { anotar } from "@/lib/panel-actividad";
import { panelConfigurado, VENTANA_MS } from "@/lib/panel-auth";
import { leerDosPasos, usarCodigo } from "@/lib/panel-2fa";
import { claveVigenteCorrecta, equipoReconocido, nuevaSesion, nuevoEquipo } from "@/lib/panel-clave";
import { cookieEquipo, cookieSesion, DURACION_SESION } from "@/lib/panel-cookie";
import { intentosAgotados, registrarFallo } from "@/lib/panel-fallos";
import { direccionDe, excedeLimite, leerJson, origenPermitido, registrarError } from "@/lib/seguridad-api";

/** Entrar al panel con la clave y, si está activado, el código de 6 dígitos. */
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
  const cuerpo = (await leerJson(request, 2_000)) as { clave?: unknown; codigo?: unknown; recordar?: unknown } | null;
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
  const cabeceras = new Headers();
  let como = "Entró al panel";
  try {
    const dos = await leerDosPasos();
    if (dos && !(await equipoReconocido(request))) {
      const codigo = typeof cuerpo?.codigo === "string" ? cuerpo.codigo.trim() : "";
      if (!codigo) return Response.json({ pideCodigo: true }, { status: 401 });
      if (!(await usarCodigo(dos, codigo))) {
        await registrarFallo(quien);
        // la clave era la correcta: conviene que ella lo vea
        await anotar(request, "Intento con la clave correcta y el código equivocado");
        return Response.json({ pideCodigo: true, error: "El código no es correcto." }, { status: 401 });
      }
      como = "Entró al panel con el código";
      if (cuerpo?.recordar === true) cabeceras.append("Set-Cookie", cookieEquipo((await nuevoEquipo()) ?? ""));
    }
    cabeceras.append("Set-Cookie", cookieSesion((await nuevaSesion()) ?? "", DURACION_SESION));
  } catch (e) {
    registrarError("No se pudo comprobar el código del panel", e);
    return Response.json({ error: "No pudimos comprobar el código. Inténtalo en un momento." }, { status: 503 });
  }
  await anotar(request, como);
  return Response.json({ ok: true }, { headers: cabeceras });
}

/** Salir del panel. */
export async function DELETE(request: Request) {
  if (!origenPermitido(request)) return Response.json({ error: "Origen no permitido." }, { status: 403 });
  return Response.json({ ok: true }, { headers: { "Set-Cookie": cookieSesion("", 0) } });
}
