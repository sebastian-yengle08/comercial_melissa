import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  NEGOCIO_POR_DEFECTO,
  telefonoTexto,
  urlWhatsAppDe,
  validarNegocio,
  vistaNegocio,
} from "@/domain/negocio";
import { guardarNegocio, leerNegocio } from "@/lib/negocio";

const buenos = {
  telefono: "924 303 858",
  direccion: "Calle Sánchez Carrión 861 A, El Porvenir, Trujillo",
  mensajeInteres: "Hola, estoy interesado en sus productos.",
  horario: "",
};

describe("valores por defecto", () => {
  it("son los mismos que usaba el sitio antes de poder editarlos", () => {
    expect(NEGOCIO_POR_DEFECTO.telefono).toBe("924303858");
    expect(NEGOCIO_POR_DEFECTO.direccion).toBe("Calle Sánchez Carrión 861 A, El Porvenir, Trujillo");
    expect(NEGOCIO_POR_DEFECTO.horario).toBe("");
    expect(validarNegocio(NEGOCIO_POR_DEFECTO).ok).toBe(true);
  });
});

describe("validarNegocio", () => {
  it("acepta datos buenos y deja el teléfono en 9 dígitos", () => {
    const r = validarNegocio(buenos);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.valor.telefono).toBe("924303858");
  });

  it("acepta el número con +51 o guiones", () => {
    for (const t of ["+51 924 303 858", "51924303858", "924-303-858"]) {
      const r = validarNegocio({ ...buenos, telefono: t });
      expect(r.ok, t).toBe(true);
      if (r.ok) expect(r.valor.telefono).toBe("924303858");
    }
  });

  it("rechaza teléfonos que no son celular de 9 dígitos que empieza en 9", () => {
    for (const t of ["", "12345", "824303858", "9243038581", "abc", "51 824303858"]) {
      expect(validarNegocio({ ...buenos, telefono: t }).ok, t).toBe(false);
    }
  });

  it("rechaza dirección corta, larga o ausente", () => {
    expect(validarNegocio({ ...buenos, direccion: "Calle" }).ok).toBe(false);
    expect(validarNegocio({ ...buenos, direccion: "x".repeat(141) }).ok).toBe(false);
    expect(validarNegocio({ ...buenos, direccion: undefined }).ok).toBe(false);
  });

  it("rechaza un mensaje demasiado corto o largo", () => {
    expect(validarNegocio({ ...buenos, mensajeInteres: "Hola" }).ok).toBe(false);
    expect(validarNegocio({ ...buenos, mensajeInteres: "x".repeat(301) }).ok).toBe(false);
  });

  it("el horario es opcional pero tiene tope", () => {
    expect(validarNegocio({ ...buenos, horario: undefined }).ok).toBe(true);
    expect(validarNegocio({ ...buenos, horario: "Lunes a sábado de 8:00 a 18:00" }).ok).toBe(true);
    expect(validarNegocio({ ...buenos, horario: "x".repeat(121) }).ok).toBe(false);
  });

  it("limpia espacios repetidos y saltos de línea", () => {
    const r = validarNegocio({
      ...buenos,
      direccion: "  Calle   Sánchez\nCarrión  861 A,   El Porvenir ",
      horario: "  L a S  ",
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.valor.direccion).toBe("Calle Sánchez Carrión 861 A, El Porvenir");
      expect(r.valor.horario).toBe("L a S");
    }
  });

  it("no revienta con entradas que no son objetos", () => {
    for (const x of [null, undefined, 5, "texto", []]) expect(validarNegocio(x).ok).toBe(false);
  });

  it("el error dice qué corregir", () => {
    const r = validarNegocio({ ...buenos, telefono: "123" });
    expect(!r.ok && r.error).toMatch(/9 dígitos/);
  });
});

describe("enlaces y presentación", () => {
  it("urlWhatsAppDe arma el enlace con el 51 y codifica el mensaje", () => {
    expect(urlWhatsAppDe("924303858")).toBe("https://wa.me/51924303858");
    expect(urlWhatsAppDe("924303858", "Hola, ¿precio?")).toBe(
      `https://wa.me/51924303858?text=${encodeURIComponent("Hola, ¿precio?")}`,
    );
  });

  it("urlWhatsAppDe devuelve null si el número no sirve (el botón no aparece)", () => {
    expect(urlWhatsAppDe("")).toBeNull();
    expect(urlWhatsAppDe("12345")).toBeNull();
    expect(urlWhatsAppDe("+51924303858")).toBeNull();
  });

  it("telefonoTexto agrupa de 3 en 3 y no toca lo demás", () => {
    expect(telefonoTexto("924303858")).toBe("924 303 858");
    expect(telefonoTexto("12345")).toBe("12345");
  });

  it("vistaNegocio entrega teléfono con espacios y los enlaces listos", () => {
    const v = vistaNegocio({ ...NEGOCIO_POR_DEFECTO, telefono: "987654321", mensajeInteres: "Hola, quiero el catálogo" });
    expect(v.telefonoTexto).toBe("987 654 321");
    expect(v.urlInteres).toBe(`https://wa.me/51987654321?text=${encodeURIComponent("Hola, quiero el catálogo")}`);
    expect(v.urlWhatsApp("Hola")).toBe("https://wa.me/51987654321?text=Hola");
  });
});

describe("leerNegocio / guardarNegocio sin base de datos", () => {
  beforeEach(() => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete (globalThis as { __negocioMemoria?: unknown }).__negocioMemoria;
  });

  it("sin nada guardado devuelve los valores por defecto", async () => {
    expect(await leerNegocio()).toEqual(NEGOCIO_POR_DEFECTO);
  });

  it("lo guardado es lo que se lee después", async () => {
    const r = validarNegocio({ ...buenos, telefono: "987654321", horario: "Lunes a viernes" });
    if (!r.ok) throw new Error(r.error);
    await guardarNegocio(r.valor);
    const leido = await leerNegocio();
    expect(leido.telefono).toBe("987654321");
    expect(leido.horario).toBe("Lunes a viernes");
  });
});
