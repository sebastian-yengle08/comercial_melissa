import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { PRODUCTOS, slugProducto } from "@/data/muestras";
import {
  unidadesElegibles,
  unidadPorDefecto,
  validarEdicionProducto,
  validarProductoNuevo,
} from "@/domain/producto-catalogo";
import { repoCatalogo } from "@/lib/catalogo-repo";
import {
  crearProducto,
  editarProducto,
  leerCatalogo,
  leerCatalogoAdmin,
  obtenerProductoAdmin,
  obtenerProductoCat,
} from "@/lib/productos-repo";

const SIN = new Set<string>();

describe("validarProductoNuevo", () => {
  it("arma un taco por docena con sus bases, sin precio ni foto", () => {
    const r = validarProductoNuevo({ categoria: "tacos", modelo: "   777  ", medida: "7" }, SIN);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.valor).toMatchObject({
      slug: "taco-777-x7",
      categoria: "tacos",
      modelo: "777",
      medida: "7",
      unidadVenta: "docena",
      eje: "base",
      valoresEje: [4, 6, 8],
      precioCentimos: null,
      fotoUrl: null,
    });
  });

  it("las falsas y plataformas se arman por talla 5 a 9", () => {
    for (const categoria of ["falsas", "plataformas"]) {
      const r = validarProductoNuevo({ categoria, modelo: "Nueva" }, SIN);
      expect(r.ok && r.valor).toMatchObject({ eje: "talla", valoresEje: [5, 6, 7, 8, 9], unidadVenta: "docena" });
    }
  });

  it("cada categoría tiene su unidad por defecto y solo las sueltas dejan elegirla", () => {
    expect(unidadPorDefecto("microporoso")).toBe("plancha");
    expect(unidadPorDefecto("bolsas")).toBe("millar");
    expect(unidadPorDefecto("pegamentos")).toBe("unidad");
    expect(unidadesElegibles("tacos")).toEqual([]);
    expect(unidadesElegibles("pegamentos")).toContain("kilo");
    expect(unidadesElegibles("pegamentos")).not.toContain("docena");
    const r = validarProductoNuevo({ categoria: "pegamentos", modelo: "Cola nueva", unidadVenta: "kilo" }, SIN);
    expect(r.ok && r.valor.unidadVenta).toBe("kilo");
  });

  it("ignora la unidad que mandan para las categorías por docena", () => {
    const r = validarProductoNuevo({ categoria: "tacos", modelo: "X1", unidadVenta: "kilo" }, SIN);
    expect(r.ok && r.valor.unidadVenta).toBe("docena");
  });

  it("rechaza lo inválido con un mensaje claro", () => {
    const err = (x: unknown) => {
      const r = validarProductoNuevo(x, SIN);
      return r.ok ? null : r.error;
    };
    expect(err({ modelo: "A" })).toMatch(/categoría/);
    expect(err({ categoria: "zapatos", modelo: "A" })).toMatch(/categoría/);
    expect(err({ categoria: "tacos", modelo: "   " })).toMatch(/nombre/);
    expect(err({ categoria: "tacos", modelo: "a".repeat(81) })).toMatch(/nombre/);
    expect(err({ categoria: "tacos", modelo: "A", medida: "ancha" })).toMatch(/número/);
    expect(err({ categoria: "falsas", modelo: "A", medida: "7" })).toMatch(/tacos/);
    expect(err({ categoria: "tacos", modelo: "A", detalle: "d".repeat(141) })).toMatch(/detalle/);
    expect(err({ categoria: "pegamentos", modelo: "A", unidadVenta: "docena" })).toMatch(/unidad/);
    expect(err({ categoria: "tacos", modelo: "!!!" })).toMatch(/letras o números/);
    expect(err(null)).toMatch(/categoría/);
  });

  it("no deja repetir una dirección existente", () => {
    const r = validarProductoNuevo({ categoria: "tacos", modelo: "777", medida: "7" }, new Set(["taco-777-x7"]));
    expect(!r.ok && r.error).toMatch(/Ya existe/);
  });

  it("la dirección nueva coincide con la regla del catálogo original", () => {
    for (const p of PRODUCTOS.slice(0, 40)) {
      expect(slugProducto(p.categoria, p.modelo, p.medida)).toBe(p.slug);
    }
  });
});

describe("validarEdicionProducto", () => {
  it("acepta cambios válidos y exige indicar si se muestra", () => {
    const ok = validarEdicionProducto({ modelo: " Nuevo nombre ", medida: "", detalle: "", activo: false }, "tacos");
    expect(ok).toEqual({ ok: true, valor: { modelo: "Nuevo nombre", medida: null, detalle: "", activo: false } });
    expect(validarEdicionProducto({ modelo: "A", detalle: "" }, "tacos").ok).toBe(false);
    expect(validarEdicionProducto({ modelo: "", activo: true }, "tacos").ok).toBe(false);
    expect(validarEdicionProducto({ modelo: "A", medida: "5", activo: true }, "falsas").ok).toBe(false);
  });
});

describe("catálogo en memoria (sin base de datos)", () => {
  beforeEach(() => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete (globalThis as { __productosMemoria?: unknown }).__productosMemoria;
    delete (globalThis as { __repoCatalogo?: unknown }).__repoCatalogo;
  });

  it("arranca con todos los productos del código, visibles", async () => {
    expect((await leerCatalogoAdmin()).length).toBe(PRODUCTOS.length);
    expect((await leerCatalogo()).length).toBe(PRODUCTOS.length);
  });

  it("un producto creado aparece y no se puede crear dos veces", async () => {
    const r = validarProductoNuevo({ categoria: "tacos", modelo: "999", medida: "9" }, SIN);
    if (!r.ok) throw new Error(r.error);
    expect(await crearProducto(r.valor)).toBe(true);
    expect(await crearProducto(r.valor)).toBe(false);
    expect((await obtenerProductoCat("taco-999-x9"))?.modelo).toBe("999");
  });

  it("un producto oculto sale del público pero sigue en el panel", async () => {
    const slug = PRODUCTOS[0].slug;
    const e = { modelo: PRODUCTOS[0].modelo, medida: PRODUCTOS[0].medida, detalle: "", activo: false };
    expect(await editarProducto(slug, e)).toBe(true);
    expect(await obtenerProductoCat(slug)).toBeUndefined();
    expect((await obtenerProductoAdmin(slug))?.activo).toBe(false);
    expect((await leerCatalogo()).length).toBe(PRODUCTOS.length - 1);
    expect(await editarProducto("no-existe", e)).toBe(false);
  });

  it("la foto que sube la dueña llega a la lista pública; al quitarla vuelve la original", async () => {
    const sinFoto = PRODUCTOS.find((p) => p.categoria === "pegamentos" && !p.fotoUrl)!;
    const conFoto = PRODUCTOS.find((p) => p.fotoUrl)!;
    for (const p of [sinFoto, conFoto]) {
      await repoCatalogo().guardarFoto(p.slug, "https://ejemplo/nueva.webp");
      expect((await obtenerProductoCat(p.slug))?.fotoUrl).toBe("https://ejemplo/nueva.webp");
      // el panel conserva la original: es la que devuelve "Quitar foto"
      expect((await obtenerProductoAdmin(p.slug))?.fotoUrl).toBe(p.fotoUrl);
      await repoCatalogo().guardarFoto(p.slug, null);
      expect((await obtenerProductoCat(p.slug))?.fotoUrl).toBe(p.fotoUrl);
    }
  });

  it("si no se pueden leer las fotos del panel, el catálogo sigue completo con las suyas", async () => {
    const aviso = vi.spyOn(console, "error").mockImplementation(() => {});
    const falla = vi.spyOn(repoCatalogo(), "ajustes").mockRejectedValue(new Error("sin base"));
    const lista = await leerCatalogo();
    expect(lista.length).toBe(PRODUCTOS.length);
    expect(lista.map((p) => p.fotoUrl)).toEqual(PRODUCTOS.map((p) => p.fotoUrl));
    falla.mockRestore();
    aviso.mockRestore();
  });
});

describe("semilla de la migración 0008", () => {
  const sql = readFileSync(join(__dirname, "..", "supabase", "migrations", "0008_productos.sql"), "utf8");

  it("las direcciones del catálogo del código no se repiten", () => {
    expect(new Set(PRODUCTOS.map((p) => p.slug)).size).toBe(PRODUCTOS.length);
  });

  it("trae los mismos productos que el código", () => {
    const filas = sql.split("\n").filter((l) => l.startsWith("  ('"));
    expect(filas.length).toBe(PRODUCTOS.length);
    for (const p of PRODUCTOS) expect(sql).toContain(`('${p.slug}',`);
  });
});
