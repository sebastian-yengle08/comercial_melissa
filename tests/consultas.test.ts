import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { diaLima, paginaDe, resumir, validarToque } from "@/domain/consultas";
import { leerToques, registrarToque } from "@/lib/consultas";

const SLUGS = new Set(["taco-304", "falsa-10"]);
// 21 dic 2026, 10:00 en Lima = 15:00 UTC
const AHORA = Date.parse("2026-12-21T15:00:00Z");
const iso = (s: string) => new Date(s).toISOString();

describe("validarToque", () => {
  it("acepta una página de la lista y un producto que existe", () => {
    expect(validarToque({ pagina: "catalogo", producto: "taco-304" }, SLUGS)).toEqual({
      ok: true,
      valor: { pagina: "catalogo", producto: "taco-304" },
    });
  });

  it("descarta el producto que no existe pero cuenta el toque", () => {
    const r = validarToque({ pagina: "inicio", producto: "inventado" }, SLUGS);
    expect(r).toEqual({ ok: true, valor: { pagina: "inicio", producto: null } });
  });

  it("rechaza páginas que no están en la lista y entradas raras", () => {
    for (const x of [{ pagina: "<script>" }, { pagina: 3 }, {}, null, "texto", []]) {
      expect(validarToque(x, SLUGS).ok).toBe(false);
    }
  });
});

describe("paginaDe", () => {
  it("reconoce cada sección por la dirección", () => {
    expect(paginaDe("/")).toBe("inicio");
    expect(paginaDe("/catalogo")).toBe("catalogo");
    expect(paginaDe("/producto/taco-304")).toBe("producto");
    expect(paginaDe("/armar")).toBe("armar");
    expect(paginaDe("/pedido")).toBe("pedido");
    expect(paginaDe("/terminos")).toBe("otra");
  });
});

describe("resumir", () => {
  it("sin toques todo es cero y no inventa nada", () => {
    const r = resumir([], AHORA);
    expect(r.hoy + r.ultimos7 + r.ultimos30).toBe(0);
    expect(r.porDia).toHaveLength(14);
    expect(r.porDia.every((d) => d.n === 0)).toBe(true);
    expect(r.productos).toEqual([]);
    expect(r.porPagina).toEqual([]);
  });

  it("usa el día de Lima: las 22:00 de Lima del 20 caen el 20 aunque en UTC ya sea el 21", () => {
    expect(diaLima(Date.parse("2026-12-21T03:00:00Z"))).toBe("2026-12-20");
    expect(diaLima(Date.parse("2026-12-21T05:30:00Z"))).toBe("2026-12-21");
  });

  it("cuenta hoy, 7 y 30 días, y deja fuera lo más viejo", () => {
    const filas = [
      { creado: iso("2026-12-21T14:00:00Z"), pagina: "inicio", producto: null }, // hoy
      { creado: iso("2026-12-16T14:00:00Z"), pagina: "catalogo", producto: "taco-304" }, // hace 5 días
      { creado: iso("2026-12-01T14:00:00Z"), pagina: "producto", producto: "taco-304" }, // hace 20
      { creado: iso("2026-11-01T14:00:00Z"), pagina: "producto", producto: "falsa-10" }, // hace 50: fuera
    ];
    const r = resumir(filas, AHORA);
    expect(r.hoy).toBe(1);
    expect(r.ultimos7).toBe(2);
    expect(r.ultimos30).toBe(3);
    expect(r.productos).toEqual([{ slug: "taco-304", n: 2 }]);
  });

  it("ordena productos y páginas de mayor a menor y ubica cada toque en su día", () => {
    const f = (producto: string | null, pagina = "producto") => ({ creado: iso("2026-12-20T14:00:00Z"), pagina, producto });
    const r = resumir([f("falsa-10"), f("taco-304"), f("taco-304"), f(null, "inicio")], AHORA);
    expect(r.productos.map((p) => p.slug)).toEqual(["taco-304", "falsa-10"]);
    expect(r.porPagina[0]).toEqual({ pagina: "producto", n: 3 });
    expect(r.porDia.find((d) => d.dia === "2026-12-20")?.n).toBe(4);
    expect(r.porDia.at(-1)?.dia).toBe("2026-12-21");
  });

  it("ignora fechas inválidas y toques del futuro", () => {
    const r = resumir(
      [
        { creado: "no-es-fecha", pagina: "inicio", producto: null },
        { creado: iso("2026-12-25T14:00:00Z"), pagina: "inicio", producto: null },
      ],
      AHORA,
    );
    expect(r.ultimos30).toBe(0);
  });
});

describe("registrarToque / leerToques sin base de datos", () => {
  beforeEach(() => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete (globalThis as { __toquesMemoria?: unknown }).__toquesMemoria;
  });

  it("lo registrado se puede leer y no guarda nada más que página y producto", async () => {
    await registrarToque({ pagina: "producto", producto: "taco-304" });
    const filas = await leerToques(new Date(Date.now() - 60_000));
    expect(filas).toHaveLength(1);
    expect(Object.keys(filas[0]).sort()).toEqual(["creado", "pagina", "producto"]);
  });

  it("no devuelve toques anteriores al instante pedido", async () => {
    await registrarToque({ pagina: "inicio", producto: null });
    expect(await leerToques(new Date(Date.now() + 60_000))).toEqual([]);
  });
});
