import { describe, expect, it } from "vitest";
import { obtenerProducto } from "@/data/muestras";
import { fraseComposicion } from "@/domain/frases";
import { leerMedidas, validarEdicionProducto } from "@/domain/producto-catalogo";

describe("medidas por taco", () => {
  it("el taco 300 de niña tiene solo dos tallas y se nombran así en el pedido", () => {
    const p = obtenerProducto("taco-300-nina")!;
    expect(p.valoresEje).toEqual([1, 2]);
    expect(fraseComposicion({ 1: 6, 2: 6 }, "base", { etiquetas: p.etiquetasEje })).toBe(
      "6 pares de talla 27-29 y 6 de talla 30-31",
    );
  });

  it("acepta un grupo de bases o de tallas, y no la mezcla ni textos sueltos", () => {
    expect(leerMedidas("8, 4")).toEqual({ ok: true, valor: { valoresEje: [4, 8], etiquetasEje: [] } });
    expect(leerMedidas("27 - 29 y 30-31")).toEqual({ ok: true, valor: { valoresEje: [1, 2], etiquetasEje: ["27-29", "30-31"] } });
    for (const mal of ["", "4, 27-29", "grande", "4, 4", "0"]) expect(leerMedidas(mal).ok, mal).toBe(false);
  });

  it("editar sin el campo no cambia las bases", () => {
    const r = validarEdicionProducto({ modelo: "304", detalle: "", activo: true }, "tacos");
    expect(r.ok && "valoresEje" in r.valor).toBe(false);
  });
});
