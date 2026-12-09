import { describe, expect, it } from "vitest";
import { obtenerProducto } from "@/data/muestras";
import { SERIE_NORMAL_TACOS } from "@/domain/docena";
import { totalesPorProducto } from "@/domain/inventario";
import {
  MAX_DOCENAS_HUELLA,
  SIN_PREFERENCIA_MARCA,
  generarCodigoPedido,
  normalizarTelefono,
  validarPedido,
} from "@/domain/pedido";

const base = {
  nombre: "  Rosa   Quispe ",
  telefono: "987 654 321",
  entrega: "recojo",
  pago: "yape",
  lineas: [
    { slug: "taco-329-gucci", cantidad: 1, composicion: SERIE_NORMAL_TACOS, tapilla: "camel" },
    { slug: "microporoso-respira-4-5", cantidad: 3 },
  ],
};

describe("teléfono", () => {
  it("acepta formatos comunes", () => {
    expect(normalizarTelefono("987 654 321")).toBe("987654321");
    expect(normalizarTelefono("+51 987-654-321")).toBe("987654321");
  });
  it("rechaza lo que no es celular", () => {
    for (const x of ["12345", "887654321", "98765432", null, 987654321]) {
      expect(normalizarTelefono(x)).toBeNull();
    }
  });
});

describe("validarPedido", () => {
  it("acepta un pedido correcto y limpia el nombre", () => {
    const r = validarPedido(base, obtenerProducto);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.pedido.nombre).toBe("Rosa Quispe");
      expect(r.pedido.telefono).toBe("987654321");
      // sin precios definidos todavía: el total queda por confirmar
      expect(r.pedido.totalCentimos).toBeNull();
    }
  });

  it("ignora cualquier precio que mande el navegador", () => {
    const r = validarPedido(
      { ...base, lineas: [{ slug: "microporoso-respira-4-5", cantidad: 2, precioCentimos: 1 }] },
      obtenerProducto,
    );
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.pedido.lineas[0].precioUnitarioCentimos).toBeNull();
  });

  it("pide dirección solo si es envío", () => {
    expect(validarPedido({ ...base, entrega: "envio" }, obtenerProducto).ok).toBe(false);
    const r = validarPedido({ ...base, entrega: "envio", direccion: "Jr. Los Pinos 123" }, obtenerProducto);
    expect(r.ok).toBe(true);
  });

  it("rechaza una docena que no suma 12", () => {
    const r = validarPedido(
      { ...base, lineas: [{ slug: "taco-329-gucci", cantidad: 1, composicion: { 4: 2, 6: 6, 8: 3 }, tapilla: "camel" }] },
      obtenerProducto,
    );
    expect(r.ok).toBe(false);
  });

  it("acepta varias docenas iguales en una sola línea y rechaza tapillas inventadas", () => {
    const linea = { slug: "taco-329-gucci", composicion: SERIE_NORMAL_TACOS, tapilla: "camel" };
    const r = validarPedido({ ...base, lineas: [{ ...linea, cantidad: 50 }] }, obtenerProducto);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.pedido.lineas[0].cantidad).toBe(50);
    expect(validarPedido({ ...base, lineas: [{ ...linea, cantidad: 0 }] }, obtenerProducto).ok).toBe(false);
    expect(validarPedido({ ...base, lineas: [{ ...linea, cantidad: 1, tapilla: "roja" }] }, obtenerProducto).ok).toBe(false);
  });

  it("rechaza productos inexistentes, cantidades raras y pedidos vacíos", () => {
    for (const lineas of [
      [{ slug: "no-existe", cantidad: 1 }],
      [{ slug: "microporoso-respira-4-5", cantidad: 0 }],
      [{ slug: "microporoso-respira-4-5", cantidad: 1.5 }],
      [{ slug: "microporoso-respira-4-5", cantidad: 1000 }],
      [{ slug: "microporoso-respira-4-5", cantidad: 1, composicion: { 4: 12 } }],
      [],
    ]) {
      expect(validarPedido({ ...base, lineas }, obtenerProducto).ok).toBe(false);
    }
  });

  it("no se rompe con entradas que no son un objeto", () => {
    for (const x of [null, undefined, "x", 5, []]) {
      expect(validarPedido(x, obtenerProducto).ok).toBe(false);
    }
  });

  it("indica qué campos fallaron", () => {
    const r = validarPedido({ ...base, nombre: "", telefono: "1", pago: "efectivo" }, obtenerProducto);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errores).sort()).toEqual(["nombre", "pago", "telefono"]);
  });
});

describe("código de pedido", () => {
  it("tiene la forma CM-XXXXXX sin caracteres confusos", () => {
    for (let i = 0; i < 50; i++) expect(generarCodigoPedido()).toMatch(/^CM-[A-HJ-NP-Z2-9]{6}$/);
  });
});

describe("huellas: por docena y por marca", () => {
  const huella = "huella-negra-cuadrada";
  const con = (linea: Record<string, unknown>) => ({ ...base, lineas: [{ slug: huella, ...linea }] });

  it("existe el producto y se vende por docena sin composición", () => {
    const p = obtenerProducto(huella)!;
    expect(p.categoria).toBe("huellas");
    expect(p.unidadVenta).toBe("docena");
    expect(p.eje).toBeNull();
  });

  it("acepta docenas y marca, y las guarda saneadas", () => {
    const r = validarPedido(con({ cantidad: 3, marca: "  Marca   Uno " }), obtenerProducto);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.pedido.lineas[0]).toMatchObject({ slug: huella, cantidad: 3, marca: "Marca Uno" });
      expect(r.pedido.lineas[0].composicion).toBeUndefined();
      expect(r.pedido.lineas[0].tapilla).toBeUndefined();
    }
  });

  it("acepta 'Sin preferencia de marca'", () => {
    const r = validarPedido(con({ cantidad: 1, marca: SIN_PREFERENCIA_MARCA }), obtenerProducto);
    expect(r.ok).toBe(true);
  });

  it("la marca es obligatoria", () => {
    for (const marca of [undefined, "", "   ", null, 5, {}, []]) {
      const r = validarPedido(con({ cantidad: 1, marca }), obtenerProducto);
      expect(r.ok, String(marca)).toBe(false);
      if (!r.ok) expect(r.errores.lineas).toMatch(/marca/i);
    }
  });

  it("rechaza marcas de más de 40 caracteres y acepta justo 40", () => {
    expect(validarPedido(con({ cantidad: 1, marca: "x".repeat(41) }), obtenerProducto).ok).toBe(false);
    expect(validarPedido(con({ cantidad: 1, marca: "x".repeat(40) }), obtenerProducto).ok).toBe(true);
  });

  it("sanea la marca: quita caracteres de control y no deja HTML ejecutable", () => {
    const r = validarPedido(con({ cantidad: 1, marca: "Mar\u0000ca\u202E <b>X</b>" }), obtenerProducto);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.pedido.lineas[0].marca).toBe("Marca bX/b");
    expect(validarPedido(con({ cantidad: 1, marca: "\u0000\u0007" }), obtenerProducto).ok).toBe(false);
  });

  it("la cantidad de docenas es un entero >= 1 y tiene tope", () => {
    for (const cantidad of [0, -1, 1.5, "2", null, NaN, Infinity, MAX_DOCENAS_HUELLA + 1]) {
      expect(validarPedido(con({ cantidad, marca: "A1" }), obtenerProducto).ok, String(cantidad)).toBe(false);
    }
    expect(validarPedido(con({ cantidad: MAX_DOCENAS_HUELLA, marca: "A1" }), obtenerProducto).ok).toBe(true);
  });

  it("no admite composición ni tapilla en una huella", () => {
    expect(validarPedido(con({ cantidad: 1, marca: "A1", composicion: { 5: 12 } }), obtenerProducto).ok).toBe(false);
    expect(validarPedido(con({ cantidad: 1, marca: "A1", tapilla: "camel" }), obtenerProducto).ok).toBe(false);
  });

  it("la marca no corresponde a productos que no son huellas", () => {
    const r = validarPedido(
      { ...base, lineas: [{ slug: "microporoso-respira-4-5", cantidad: 1, marca: "A1" }] },
      obtenerProducto,
    );
    expect(r.ok).toBe(false);
    const t = validarPedido(
      { ...base, lineas: [{ slug: "taco-329-gucci", cantidad: 1, composicion: SERIE_NORMAL_TACOS, tapilla: "camel", marca: "A1" }] },
      obtenerProducto,
    );
    expect(t.ok).toBe(false);
  });

  it("dos marcas de la misma huella son líneas distintas y el stock suma docenas", () => {
    const r = validarPedido(
      { ...base, lineas: [{ slug: huella, cantidad: 2, marca: "A1" }, { slug: huella, cantidad: 1, marca: "B2" }] },
      obtenerProducto,
    );
    expect(r.ok).toBe(true);
    if (r.ok) expect(totalesPorProducto(r.pedido.lineas)).toEqual([{ slug: huella, cantidad: 3 }]);
  });

  it("una docena de talla sigue exigiendo composición", () => {
    expect(validarPedido({ ...base, lineas: [{ slug: "falsa-varesina", cantidad: 1 }] }, obtenerProducto).ok).toBe(false);
  });
});
