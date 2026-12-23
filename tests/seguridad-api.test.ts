import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { leerBytes, leerJson, origenPermitido, rechazoMutacionPanel, registrarError } from "@/lib/seguridad-api";
import { tokenPanel } from "@/lib/panel-auth";

const pet = (cabeceras: Record<string, string>, cuerpo?: string) =>
  new Request("http://localhost:3110/api/x", {
    method: "POST",
    headers: cabeceras,
    body: cuerpo,
  });

afterEach(() => vi.unstubAllEnvs());

describe("origenPermitido", () => {
  it("acepta el mismo sitio y una petición sin Origin", () => {
    expect(origenPermitido(pet({ origin: "https://majoer.pe", host: "majoer.pe" }))).toBe(true);
    expect(origenPermitido(pet({ host: "majoer.pe" }))).toBe(true);
  });

  it("rechaza otro sitio o un Origin ilegible", () => {
    expect(origenPermitido(pet({ origin: "https://malo.example", host: "majoer.pe" }))).toBe(false);
    expect(origenPermitido(pet({ origin: "no-es-url", host: "majoer.pe" }))).toBe(false);
  });

  it("detrás de un proxy usa x-forwarded-host", () => {
    expect(
      origenPermitido(pet({ origin: "https://majoer.pe", host: "interno:3000", "x-forwarded-host": "majoer.pe" })),
    ).toBe(true);
  });
});

describe("rechazoMutacionPanel", () => {
  it("401 sin sesión, 403 con sesión pero de otro origen, null si todo está bien", async () => {
    vi.stubEnv("PANEL_CLAVE", "clave-de-prueba");
    const cookie = `cm-panel=${tokenPanel()}`;
    expect((await rechazoMutacionPanel(pet({ host: "majoer.pe" })))?.status).toBe(401);
    expect((await rechazoMutacionPanel(pet({ cookie, origin: "https://malo.example", host: "majoer.pe" })))?.status).toBe(403);
    expect(await rechazoMutacionPanel(pet({ cookie, origin: "https://majoer.pe", host: "majoer.pe" }))).toBeNull();
  });
});

describe("leerJson", () => {
  it("lee un JSON dentro del tope", async () => {
    expect(await leerJson(pet({}, '{"a":1}'))).toEqual({ a: 1 });
  });

  it("devuelve null con JSON inválido, vacío o por encima del tope", async () => {
    expect(await leerJson(pet({}, "{roto"))).toBeNull();
    expect(await leerJson(pet({}))).toBeNull();
    expect(await leerJson(pet({}, JSON.stringify({ x: "a".repeat(200) })), 100)).toBeNull();
  });

  it("corta aunque el Content-Length mienta", async () => {
    const grande = JSON.stringify({ x: "a".repeat(5000) });
    expect(await leerJson(pet({ "content-length": "10" }, grande), 1000)).toBeNull();
  });
});

describe("leerBytes", () => {
  it("devuelve los bytes tal cual si caben en el tope", async () => {
    const r = await leerBytes(pet({}, "abc"), 10);
    expect(r?.toString()).toBe("abc");
  });

  it("devuelve null si el cuerpo está vacío o pasa del tope, aunque el Content-Length mienta", async () => {
    expect(await leerBytes(pet({}), 10)).toBeNull();
    expect(await leerBytes(pet({}, "a".repeat(50)), 10)).toBeNull();
    expect(await leerBytes(pet({ "content-length": "5" }, "a".repeat(50)), 10)).toBeNull();
  });
});

describe("registrarError", () => {
  it("registra solo el nombre y el mensaje, no el objeto del error", () => {
    const espia = vi.spyOn(console, "error").mockImplementation(() => {});
    const e = Object.assign(new Error("falló"), { detalle: { cliente: "Ana", telefono: "999" } });
    registrarError("No se pudo guardar el pedido", e);
    expect(espia).toHaveBeenCalledTimes(1);
    const salida = espia.mock.calls[0].join(" ");
    expect(salida).toContain("Error: falló");
    expect(salida).not.toContain("Ana");
    espia.mockRestore();
  });
});
