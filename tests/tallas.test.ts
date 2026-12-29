import { describe, expect, it } from "vitest";
import { PRODUCTOS, obtenerProducto } from "@/data/muestras";
import {
  SERIE_NORMAL_FALSAS,
  SERIE_NORMAL_TACOS,
  agregarPar,
  esDocenaCompleta,
  serieNormalPara,
  totalPares,
  validarComposicion,
} from "@/domain/docena";
import { fraseComposicion } from "@/domain/frases";

const falsas = PRODUCTOS.filter((p) => p.categoria === "falsas");
const plataformas = PRODUCTOS.filter((p) => p.categoria === "plataformas");

describe("falsas y plataformas: tallas 5 a 9 en pares completos", () => {
  it("la serie normal es 2(5), 2(6), 4(7), 2(8), 2(9) y suma 12 pares", () => {
    expect(SERIE_NORMAL_FALSAS).toEqual({ 5: 2, 6: 2, 7: 4, 8: 2, 9: 2 });
    expect(totalPares(SERIE_NORMAL_FALSAS)).toBe(12);
  });

  it("la serie normal es válida para TODAS las falsas y plataformas", () => {
    for (const p of [...falsas, ...plataformas]) {
      expect(validarComposicion(SERIE_NORMAL_FALSAS, p.valoresEje).ok, p.slug).toBe(true);
      expect(serieNormalPara(p.eje!, p.valoresEje), p.slug).toEqual(SERIE_NORMAL_FALSAS);
    }
  });

  it("acepta otras combinaciones mientras sumen 12 pares", () => {
    const valores = [5, 6, 7, 8, 9];
    expect(validarComposicion({ 5: 12 }, valores).ok).toBe(true);
    expect(validarComposicion({ 5: 3, 9: 9 }, valores).ok).toBe(true);
    expect(validarComposicion({ 5: 1, 6: 2, 7: 3, 8: 3, 9: 3 }, valores).ok).toBe(true);
    expect(validarComposicion({ 5: 2, 6: 2, 7: 4, 8: 2, 9: 1 }, valores).ok).toBe(false);
    expect(validarComposicion({ 5: 2, 6: 2, 7: 4, 8: 2, 9: 3 }, valores).ok).toBe(false);
  });

  it("la talla 3 solo existe donde la dueña la conservó", () => {
    const conTres = obtenerProducto("falsa-plastitak-cerrada")!;
    expect(validarComposicion({ 3: 2, 5: 2, 7: 8 }, conTres.valoresEje).ok).toBe(true);
    expect(serieNormalPara("talla", conTres.valoresEje)).toEqual(SERIE_NORMAL_FALSAS);
    const sinTres = obtenerProducto("falsa-varesina")!;
    expect(validarComposicion({ 3: 2, 5: 10 }, sinTres.valoresEje).ok).toBe(false);
    expect(validarComposicion({ 3: 12 }, plataformas[0].valoresEje).ok).toBe(false);
  });

  it("rechaza tallas inexistentes, pares sueltos y medios pares", () => {
    const valores = [5, 6, 7, 8, 9];
    expect(validarComposicion({ 4: 12 }, valores).ok).toBe(false);
    expect(validarComposicion({ 10: 12 }, valores).ok).toBe(false);
    expect(validarComposicion({ 5: 11.5, 6: 0.5 }, valores).ok).toBe(false);
    expect(validarComposicion({ 5: -1, 6: 13 }, valores).ok).toBe(false);
  });

  it("el armador nunca pasa de 12 pares con la talla 3", () => {
    let c = {};
    for (let i = 0; i < 20; i++) c = agregarPar(c, 3);
    expect(totalPares(c)).toBe(12);
    expect(esDocenaCompleta(c)).toBe(true);
  });
});

describe("serie normal según el eje", () => {
  it("tacos: base 4/6/8", () => {
    expect(serieNormalPara("base", [4, 6, 8])).toEqual(SERIE_NORMAL_TACOS);
  });
  it("no ofrece serie si faltan valores del producto", () => {
    expect(serieNormalPara("talla", [5, 7, 9])).toBeNull();
    expect(serieNormalPara("base", [4, 6])).toBeNull();
    expect(serieNormalPara(null, [])).toBeNull();
  });
});

describe("frases con talla 3", () => {
  it("una sola talla 3", () => {
    expect(fraseComposicion({ 3: 12 }, "talla")).toBe("12 pares de talla 3");
    expect(fraseComposicion({ 3: 1 }, "talla")).toBe("1 par de talla 3");
  });
  it("talla 3 ordenada primero, con total", () => {
    expect(fraseComposicion({ 9: 2, 3: 4, 5: 6 }, "talla", { conTotal: true })).toBe(
      "12 pares: 4 de talla 3, 6 de talla 5 y 2 de talla 9",
    );
  });
  it("sin total", () => {
    expect(fraseComposicion({ 3: 2, 7: 10 }, "talla")).toBe("2 pares de talla 3 y 10 de talla 7");
  });
});
