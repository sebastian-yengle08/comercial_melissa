import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { POST as entrar } from "@/app/api/panel/entrar/route";
import { activarDosPasos, desactivarDosPasos, leerDosPasos, usarCodigo } from "@/lib/panel-2fa";
import { nuevaSesion, sesionValida } from "@/lib/panel-clave";
import { base32, codigoEnPaso, pasoDelCodigo, secretoNuevo } from "@/lib/totp";

const paso = () => Math.floor(Date.now() / 30_000);
const pedir = (cuerpo: object, cookie = "") =>
  entrar(
    new Request("http://localhost/api/panel/entrar", {
      method: "POST",
      headers: { "Content-Type": "application/json", origin: "http://localhost", host: "localhost", cookie },
      body: JSON.stringify(cuerpo),
    }),
  );
const preparar = () => {
  vi.stubEnv("PANEL_CLAVE", "clave-de-prueba");
  vi.stubEnv("SUPABASE_URL", "");
};

afterEach(async () => {
  await desactivarDosPasos();
  vi.unstubAllEnvs();
});

describe("código de 6 dígitos", () => {
  it("coincide con los valores del RFC 6238", () => {
    const secreto = base32(Buffer.from("12345678901234567890"));
    expect(codigoEnPaso(secreto, 1)).toBe("287082");
    expect(codigoEnPaso(secreto, Math.floor(1111111109 / 30))).toBe("081804");
    expect(pasoDelCodigo(secreto, "287082", 59_000)).toBe(1);
    expect(pasoDelCodigo(secreto, "287082", 10 * 60_000)).toBeNull();
  });

  it("cada código sirve una sola vez, el de la app y el de respaldo", async () => {
    preparar();
    const secreto = secretoNuevo();
    const [respaldo] = await activarDosPasos(secreto, 0);
    const codigo = codigoEnPaso(secreto, paso());
    expect(await usarCodigo((await leerDosPasos())!, codigo)).toBe(true);
    expect(await usarCodigo((await leerDosPasos())!, codigo)).toBe(false);
    expect(await usarCodigo((await leerDosPasos())!, respaldo.toLowerCase())).toBe(true);
    expect(await usarCodigo((await leerDosPasos())!, respaldo)).toBe(false);
  });

  it("con la verificación activada la clave sola no entra, y activarla cierra las sesiones de antes", async () => {
    preparar();
    const vieja = await nuevaSesion();
    const secreto = secretoNuevo();
    await activarDosPasos(secreto, 0);
    expect(await sesionValida(vieja)).toBe(false);

    const sinCodigo = await pedir({ clave: "clave-de-prueba" });
    expect(sinCodigo.status).toBe(401);
    expect(sinCodigo.headers.get("set-cookie")).toBeNull();

    const bien = await pedir({ clave: "clave-de-prueba", codigo: codigoEnPaso(secreto, paso()), recordar: true });
    expect(bien.status).toBe(200);
    const equipo = bien.headers.getSetCookie().find((c) => c.startsWith("cm-equipo="))!.split(";")[0];
    // equipo reconocido: entra sin código, pero nunca sin la clave
    expect((await pedir({ clave: "clave-de-prueba" }, equipo)).status).toBe(200);
    expect((await pedir({ clave: "otra-clave" }, equipo)).status).toBe(401);
  });
});
