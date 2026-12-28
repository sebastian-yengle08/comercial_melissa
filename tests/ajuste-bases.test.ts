import { describe, expect, it } from "vitest";
import { ajustarComposicion } from "@/domain/docena";

describe("cambios de bases con la docena a medio armar", () => {
  it("quita los pares de la base desactivada y conserva el resto", () => {
    const r = ajustarComposicion({ 4: 2, 6: 6, 8: 4 }, "base", { valores: [4, 6, 8] }, { valores: [4, 6] });
    expect(r).toEqual({ 4: 2, 6: 6 });
  });

  it("no cambia nada si solo se agrega una base", () => {
    expect(ajustarComposicion({ 6: 3 }, "base", { valores: [6, 8] }, { valores: [4, 6, 8] })).toEqual({ 6: 3 });
  });

  it("sigue a la base por su nombre cuando las medidas propias cambian de posición", () => {
    const r = ajustarComposicion(
      { 1: 5, 2: 7 },
      "base",
      { valores: [1, 2], etiquetas: ["27-29", "30-31"] },
      { valores: [1], etiquetas: ["30-31"] },
    );
    expect(r).toEqual({ 1: 7 });
  });
});
