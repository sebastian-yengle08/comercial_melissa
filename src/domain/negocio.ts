import { MENSAJE_INTERES, NEGOCIO, TELEFONO_POR_DEFECTO } from "@/lib/config";
import type { Resultado } from "./inventario";

/** Lo que la dueña puede cambiar desde el panel. El teléfono se guarda como 9 dígitos, sin el 51. */
export type DatosNegocio = {
  telefono: string;
  direccion: string;
  mensajeInteres: string;
  /** Opcional: vacío = no se muestra en el sitio. */
  horario: string;
};

/** Lo que muestra el sitio mientras no haya nada guardado (o si la base no responde). */
export const NEGOCIO_POR_DEFECTO: DatosNegocio = {
  telefono: TELEFONO_POR_DEFECTO,
  direccion: NEGOCIO.direccion,
  mensajeInteres: MENSAJE_INTERES,
  horario: "",
};

export const LIMITES_NEGOCIO = {
  direccion: { min: 8, max: 140 },
  mensaje: { min: 10, max: 300 },
  horario: { max: 120 },
} as const;

/** "924303858" → "924 303 858". Si no tiene 9 dígitos se deja tal cual. */
export function telefonoTexto(telefono: string): string {
  return telefono.replace(/^(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3");
}

/** Enlace de WhatsApp, o null si el número no es válido (entonces el botón no aparece). */
export function urlWhatsAppDe(telefono: string, mensaje?: string): string | null {
  if (!/^\d{9}$/.test(telefono)) return null;
  const base = `https://wa.me/51${telefono}`;
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
}

/** Un solo renglón, sin espacios de más ni caracteres de control. */
function limpiar(x: unknown): string {
  // eslint-disable-next-line no-control-regex
  return typeof x === "string" ? x.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim() : "";
}

/** Valida lo que llega del panel. Cada error dice qué corregir. */
export function validarNegocio(x: unknown): Resultado<DatosNegocio> {
  const c = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;

  let digitos = typeof c.telefono === "string" ? c.telefono.replace(/\D/g, "") : "";
  if (digitos.length === 11 && digitos.startsWith("51")) digitos = digitos.slice(2);
  if (!/^9\d{8}$/.test(digitos)) {
    return { ok: false, error: "El WhatsApp debe tener 9 dígitos y empezar con 9, por ejemplo 924 303 858." };
  }

  const direccion = limpiar(c.direccion);
  const d = LIMITES_NEGOCIO.direccion;
  if (direccion.length < d.min || direccion.length > d.max) {
    return { ok: false, error: `Escribe la dirección completa (entre ${d.min} y ${d.max} letras).` };
  }

  const mensajeInteres = limpiar(c.mensajeInteres);
  const m = LIMITES_NEGOCIO.mensaje;
  if (mensajeInteres.length < m.min || mensajeInteres.length > m.max) {
    return { ok: false, error: `El mensaje de WhatsApp debe tener entre ${m.min} y ${m.max} letras.` };
  }

  const horario = limpiar(c.horario);
  if (horario.length > LIMITES_NEGOCIO.horario.max) {
    return { ok: false, error: `El horario no puede pasar de ${LIMITES_NEGOCIO.horario.max} letras.` };
  }

  return { ok: true, valor: { telefono: digitos, direccion, mensajeInteres, horario } };
}

/** Los datos ya listos para usar en pantalla: teléfono con espacios y el armador de enlaces de WhatsApp. */
export function vistaNegocio(d: DatosNegocio) {
  return {
    ...d,
    telefonoTexto: telefonoTexto(d.telefono),
    /** Enlace de WhatsApp con un mensaje a medida; null si el número no sirve. */
    urlWhatsApp: (mensaje?: string) => urlWhatsAppDe(d.telefono, mensaje),
    /** Enlace con el mensaje general de interés (el de los botones de WhatsApp de todo el sitio). */
    urlInteres: urlWhatsAppDe(d.telefono, d.mensajeInteres),
  };
}

export type VistaNegocio = ReturnType<typeof vistaNegocio>;
