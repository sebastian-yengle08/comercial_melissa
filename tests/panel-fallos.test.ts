import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { excedeLimite } from "@/lib/seguridad-api";
import { huella, intentosAgotados, registrarFallo, type AlmacenFallos } from "@/lib/panel-fallos";

/** Almacén en memoria que imita la tabla compartida: lo que anota una "instancia" lo ve la otra. */
function almacenFalso() {
  const filas: { quien: string; t: number }[] = [];
  let ahora = 0;
  const almacen: AlmacenFallos = {
    async contar(quien, desde) {
      const recientes = filas.filter((f) => f.t >= desde.getTime());
      return { propios: recientes.filter((f) => f.quien === quien).length, general: recientes.length };
    },
    async anotar(quien) {
      filas.push({ quien, t: ahora });
    },
  };
  return { almacen, filas, poner: (t: number) => (ahora = t) };
}

beforeEach(() => {
  // cada prueba parte de memoria limpia
  (globalThis as { __fallosPanelIp?: unknown; __limites?: unknown }).__fallosPanelIp = undefined;
  (globalThis as { __limites?: unknown }).__limites = undefined;
});

describe("huella", () => {
  it("no guarda la dirección: es un hash estable y corto", () => {
    const h = huella("203.0.113.7");
    expect(h).toMatch(/^[0-9a-f]{32}$/);
    expect(h).not.toContain("203");
    expect(huella("203.0.113.7")).toBe(h);
    expect(huella("203.0.113.8")).not.toBe(h);
  });
});

describe("intentos del panel con almacén compartido", () => {
  it("cinco fallos desde una dirección la bloquean aunque la memoria del proceso esté vacía", async () => {
    const { almacen, poner } = almacenFalso();
    poner(1_000_000);
    for (let i = 0; i < 5; i++) await registrarFallo("203.0.113.7", 1_000_000, almacen);
    // otra instancia del servidor: su memoria no sabe nada, pero la tabla sí
    (globalThis as { __fallosPanelIp?: unknown }).__fallosPanelIp = undefined;
    expect(await intentosAgotados("203.0.113.7", 1_000_001, almacen)).toBe(true);
    expect(await intentosAgotados("198.51.100.9", 1_000_001, almacen)).toBe(false);
  });

  it("pasada la ventana de 15 minutos ya no cuentan", async () => {
    const { almacen, poner } = almacenFalso();
    poner(1_000_000);
    for (let i = 0; i < 5; i++) await registrarFallo("203.0.113.7", 1_000_000, almacen);
    (globalThis as { __fallosPanelIp?: unknown }).__fallosPanelIp = undefined;
    expect(await intentosAgotados("203.0.113.7", 1_000_000 + 16 * 60 * 1000, almacen)).toBe(false);
  });

  it("si la base falla, el panel sigue accesible y se usa solo la memoria", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const roto: AlmacenFallos = {
      contar: async () => {
        throw new Error("sin conexión");
      },
      anotar: async () => {
        throw new Error("sin conexión");
      },
    };
    await registrarFallo("203.0.113.7", 1_000_000, roto);
    expect(await intentosAgotados("203.0.113.7", 1_000_001, roto)).toBe(false);
    for (let i = 0; i < 5; i++) await registrarFallo("203.0.113.7", 1_000_000, roto);
    expect(await intentosAgotados("203.0.113.7", 1_000_001, roto)).toBe(true);
  });
});

describe("excedeLimite", () => {
  it("deja pasar hasta el máximo y corta el siguiente", () => {
    for (let i = 0; i < 3; i++) expect(excedeLimite("t", "ip-1", 3, 60_000, 1000 + i)).toBe(false);
    expect(excedeLimite("t", "ip-1", 3, 60_000, 1010)).toBe(true);
  });
  it("cada dirección y cada nombre llevan su cuenta", () => {
    for (let i = 0; i < 3; i++) excedeLimite("t", "ip-1", 3, 60_000, 1000);
    expect(excedeLimite("t", "ip-2", 3, 60_000, 1001)).toBe(false);
    expect(excedeLimite("otro", "ip-1", 3, 60_000, 1001)).toBe(false);
  });
  it("al pasar la ventana vuelve a dejar pasar", () => {
    for (let i = 0; i < 3; i++) excedeLimite("t", "ip-1", 3, 60_000, 1000);
    expect(excedeLimite("t", "ip-1", 3, 60_000, 1000 + 61_000)).toBe(false);
  });
});
