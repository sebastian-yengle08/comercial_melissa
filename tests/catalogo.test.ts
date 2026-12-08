import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CATEGORIAS,
  PRODUCTOS,
  nombreProducto,
  nombreUnidad,
  obtenerProducto,
} from "@/data/muestras";

describe("catálogo", () => {
  it("no repite slugs ni nombres", () => {
    const slugs = PRODUCTOS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const nombres = PRODUCTOS.map((p) => nombreProducto(p));
    expect(new Set(nombres).size).toBe(nombres.length);
  });

  it("todo slug es una dirección válida", () => {
    for (const p of PRODUCTOS) expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("cada categoría listada tiene productos y ninguno queda sin listar", () => {
    const usadas = new Set(PRODUCTOS.map((p) => p.categoria));
    for (const c of CATEGORIAS) expect(usadas.has(c.id), c.id).toBe(true);
    for (const u of usadas) expect(CATEGORIAS.some((c) => c.id === u), u).toBe(true);
  });

  it("lo que se vende por docena se arma por un eje con valores; lo demás no", () => {
    for (const p of PRODUCTOS) {
      if (p.unidadVenta === "docena") {
        expect(p.eje, p.slug).not.toBeNull();
        expect(p.valoresEje.length, p.slug).toBeGreaterThan(0);
      } else {
        expect(p.eje, p.slug).toBeNull();
        expect(p.valoresEje, p.slug).toHaveLength(0);
      }
    }
  });

  it("no inventa precios; toda foto apunta a un archivo que existe", () => {
    const fotos = PRODUCTOS.filter((p) => p.fotoUrl);
    expect(fotos.length).toBe(40);
    for (const p of PRODUCTOS) {
      expect(p.precioCentimos, p.slug).toBeNull();
      if (p.fotoUrl) expect(existsSync(join(process.cwd(), "public", p.fotoUrl)), p.slug).toBe(true);
    }
  });

  it("encuentra los productos del Word", () => {
    expect(nombreProducto(obtenerProducto("taco-304")!)).toBe("Taco 304");
    expect(nombreProducto(obtenerProducto("taco-547-brenda")!)).toBe("Taco 547 Brenda");
    expect(nombreProducto(obtenerProducto("taco-venezia-x5")!)).toBe("Taco Venezia x5");
  });

  it("las falsas traen las medidas de la lista", () => {
    expect(obtenerProducto("falsa-plastitak-sandalera")!.valoresEje).toEqual([5, 7, 9]);
    expect(obtenerProducto("falsa-plastitak-cerrada")!.valoresEje).toEqual([3, 5, 7, 9]);
  });

  it("nombra las unidades en singular y plural", () => {
    expect(nombreUnidad("docena", 1)).toBe("1 docena");
    expect(nombreUnidad("millar", 2)).toBe("2 millares");
    expect(nombreUnidad("unidad", 3)).toBe("3 unidades");
  });
});
