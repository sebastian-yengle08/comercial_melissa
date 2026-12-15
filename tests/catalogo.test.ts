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

  it("lo que se arma por pares tiene eje con valores; lo demás no", () => {
    for (const p of PRODUCTOS) {
      if (p.eje) {
        expect(p.unidadVenta, p.slug).toBe("docena");
        expect(p.valoresEje.length, p.slug).toBeGreaterThan(0);
      } else {
        expect(p.valoresEje, p.slug).toHaveLength(0);
      }
      // todo lo que se vende por docena, salvo las huellas, se arma por pares
      if (p.unidadVenta === "docena" && p.categoria !== "huellas") expect(p.eje, p.slug).not.toBeNull();
    }
  });

  it("no inventa precios; toda foto apunta a un archivo que existe", () => {
    const fotos = PRODUCTOS.filter((p) => p.fotoUrl);
    expect(fotos.length).toBe(43);
    for (const p of PRODUCTOS) {
      expect(p.precioCentimos, p.slug).toBeNull();
      if (p.fotoUrl) expect(existsSync(join(process.cwd(), "public", p.fotoUrl)), p.slug).toBe(true);
      for (const f of p.fotosExtra) expect(existsSync(join(process.cwd(), "public", f)), `${p.slug} ${f}`).toBe(true);
    }
  });

  it("encuentra los productos del Word", () => {
    expect(nombreProducto(obtenerProducto("taco-304")!)).toBe("Taco 304");
    expect(nombreProducto(obtenerProducto("taco-547-brenda")!)).toBe("Taco 547 Brenda");
    expect(nombreProducto(obtenerProducto("taco-venezia-x5")!)).toBe("Taco Venezia x5");
  });

  it("todas las falsas aceptan tallas 5 a 9 y conservan la 3 donde ya la tenían", () => {
    const falsas = PRODUCTOS.filter((p) => p.categoria === "falsas");
    expect(falsas.length).toBe(5);
    for (const p of falsas) {
      expect(p.unidadVenta, p.slug).toBe("docena");
      expect(p.eje, p.slug).toBe("talla");
      expect([5, 6, 7, 8, 9].every((t) => p.valoresEje.includes(t)), p.slug).toBe(true);
      expect([...p.valoresEje], p.slug).toEqual([...p.valoresEje].sort((a, b) => a - b));
    }
    expect(obtenerProducto("falsa-plastitak-sandalera")!.valoresEje).toEqual([5, 6, 7, 8, 9]);
    expect(obtenerProducto("falsa-plastitak-cerrada")!.valoresEje).toEqual([3, 5, 6, 7, 8, 9]);
    expect(obtenerProducto("falsa-falsaplast-sandalera")!.valoresEje).toEqual([3, 5, 6, 7, 8, 9]);
    expect(obtenerProducto("falsa-varesina")!.valoresEje).toEqual([5, 6, 7, 8, 9]);
    expect(obtenerProducto("falsa-de-nina-plastitak")!.valoresEje).toEqual([5, 6, 7, 8, 9]);
  });

  it("el detalle de falsas y plataformas dice sus tallas con firmeza", () => {
    for (const p of PRODUCTOS.filter((x) => x.categoria === "falsas")) {
      expect(p.detalle, p.slug).toBe(p.valoresEje.includes(3) ? "Tallas 3 y 5 a 9" : "Tallas 5 a 9");
    }
    const plataformas = PRODUCTOS.filter((p) => p.categoria === "plataformas");
    expect(plataformas.length).toBeGreaterThan(0);
    for (const p of plataformas) {
      expect(p.valoresEje, p.slug).toEqual([5, 6, 7, 8, 9]);
      expect(p.detalle, p.slug).toBe("Tallas 5 a 9");
    }
  });

  it("las 9 huellas se venden por docena, sin eje ni composición", () => {
    const huellas = PRODUCTOS.filter((p) => p.categoria === "huellas");
    expect(huellas).toHaveLength(9);
    for (const p of huellas) {
      expect(p.unidadVenta, p.slug).toBe("docena");
      expect(p.eje, p.slug).toBeNull();
      expect(p.valoresEje, p.slug).toHaveLength(0);
      expect(p.detalle, p.slug).not.toMatch(/confirmar/i);
    }
  });

  it("nombra las unidades en singular y plural", () => {
    expect(nombreUnidad("docena", 1)).toBe("1 docena");
    expect(nombreUnidad("millar", 2)).toBe("2 millares");
    expect(nombreUnidad("unidad", 3)).toBe("3 unidades");
  });
});
