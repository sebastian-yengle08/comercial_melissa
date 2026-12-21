import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { validarClaveNueva } from "@/domain/clave";
import { cifrarClave, claveCoincide, claveVigenteCorrecta, guardarClave, leerAcceso } from "@/lib/panel-clave";

describe("validarClaveNueva", () => {
  it("acepta una frase con espacios y tildes", () => {
    const r = validarClaveNueva("Mis zapatos favoritos 2026", "otra-clave");
    expect(r).toEqual({ ok: true, valor: "Mis zapatos favoritos 2026" });
  });

  it("rechaza claves cortas, larguísimas o con espacios en los bordes", () => {
    expect(validarClaveNueva("corta1", "x").ok).toBe(false);
    expect(validarClaveNueva("a".repeat(101) + "bcd", "x").ok).toBe(false);
    expect(validarClaveNueva(" con espacios ", "x").ok).toBe(false);
  });

  it("rechaza las obvias y las repetitivas", () => {
    for (const c of ["12345678", "Password", "qwertyui", "contraseña", "Majoer 123", "aaaaaaaaaa", "11111111"]) {
      expect(validarClaveNueva(c, "x").ok, c).toBe(false);
    }
  });

  it("rechaza que la nueva sea igual a la actual", () => {
    const r = validarClaveNueva("clave-que-ya-tenia", "clave-que-ya-tenia");
    expect(!r.ok && r.error).toMatch(/distinta/);
  });

  it("rechaza lo que no es texto", () => {
    for (const x of [undefined, null, 12345678, {}]) expect(validarClaveNueva(x, "x").ok).toBe(false);
  });
});

describe("cifrado de la clave", () => {
  it("no guarda la clave y cada cifrado lleva su propia sal", async () => {
    const a = await cifrarClave("mi clave secreta");
    const b = await cifrarClave("mi clave secreta");
    expect(a).not.toContain("mi clave secreta");
    expect(a).not.toBe(b);
    expect(a.startsWith("scrypt1$")).toBe(true);
  });

  it("reconoce la clave correcta y rechaza la incorrecta", async () => {
    const h = await cifrarClave("mi clave secreta");
    expect(await claveCoincide("mi clave secreta", h)).toBe(true);
    expect(await claveCoincide("mi clave secreta ", h)).toBe(false);
    expect(await claveCoincide("otra", h)).toBe(false);
  });

  it("un valor guardado dañado nunca coincide", async () => {
    for (const malo of ["", "texto", "scrypt1$$", "md5$a$b"]) expect(await claveCoincide("x", malo)).toBe(false);
  });
});

describe("PANEL_CLAVE pegada con espacios o salto de línea", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("ignora lo sobrante al principio y al final, pero no cambia la clave", async () => {
    const { claveCorrecta, panelConfigurado } = await import("@/lib/panel-auth");
    vi.stubEnv("PANEL_CLAVE", "  clave-de-prueba\n");
    expect(panelConfigurado()).toBe(true);
    expect(claveCorrecta("clave-de-prueba")).toBe(true);
    expect(claveCorrecta("clave-de-prueba\n")).toBe(false);
    expect(claveCorrecta("otra-clave-distinta")).toBe(false);
  });

  it("una clave de solo espacios o demasiado corta sigue cerrando el panel", async () => {
    const { panelConfigurado } = await import("@/lib/panel-auth");
    vi.stubEnv("PANEL_CLAVE", "        \n");
    expect(panelConfigurado()).toBe(false);
    vi.stubEnv("PANEL_CLAVE", " corta ");
    expect(panelConfigurado()).toBe(false);
  });
});

describe("clave vigente (sin base de datos)", () => {
  beforeEach(() => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete (globalThis as { __claveMemoria?: unknown }).__claveMemoria;
    vi.stubEnv("PANEL_CLAVE", "clave-del-servidor");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("mientras ella no elija una, vale la del servidor", async () => {
    expect(await leerAcceso()).toBeNull();
    expect(await claveVigenteCorrecta("clave-del-servidor")).toBe(true);
    expect(await claveVigenteCorrecta("otra")).toBe(false);
  });

  it("al elegir la suya, la del servidor deja de abrir el panel", async () => {
    await guardarClave("la clave que eligió ella");
    expect(await claveVigenteCorrecta("la clave que eligió ella")).toBe(true);
    expect(await claveVigenteCorrecta("clave-del-servidor")).toBe(false);
    expect((await leerAcceso())?.actualizado).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("entradas que no son texto o son enormes se rechazan", async () => {
    expect(await claveVigenteCorrecta(undefined)).toBe(false);
    expect(await claveVigenteCorrecta("")).toBe(false);
    expect(await claveVigenteCorrecta("x".repeat(500))).toBe(false);
  });
});
