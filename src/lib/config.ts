/** Datos del negocio que aún no existen: se dejan vacíos, nunca inventados. */
const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP || "51924303858").replace(/\D/g, "");

/** null mientras Erika no entregue su número: el botón simplemente no aparece. */
export function urlWhatsApp(mensaje?: string): string | null {
  if (!WHATSAPP) return null;
  return mensaje
    ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`
    : `https://wa.me/${WHATSAPP}`;
}

/**
 * Por seguridad con los precios, por ahora la página muestra el catálogo y el pedido se cierra
 * por WhatsApp. Para volver a vender en la página (carrito y pedido), poner
 * NEXT_PUBLIC_VENTA_EN_LINEA=1.
 */
export const VENTA_EN_LINEA = process.env.NEXT_PUBLIC_VENTA_EN_LINEA === "1";

/** Número de Yape de Erika. Vacío hasta que lo entregue: nunca se inventa. */
export const YAPE_NUMERO = (process.env.NEXT_PUBLIC_YAPE ?? "").replace(/\D/g, "");

/** Datos de la cuenta para transferencias, tal como Erika los escriba. Vacío hasta entonces. */
export const CUENTA_TRANSFERENCIA = (process.env.NEXT_PUBLIC_CUENTA ?? "").trim();

export const NEGOCIO = {
  nombre: "Consorcio Majoer",
  zona: "Sánchez Carrión, El Porvenir, Trujillo",
  direccion: "Calle Sánchez Carrión 861 A, El Porvenir, Trujillo",
  /** el mismo número de WhatsApp, para escribirlo como texto */
  telefono: "924 303 858",
} as const;

/** Mensaje con el que se abre el chat cuando la persona entra desde un botón general de WhatsApp. */
export const MENSAJE_INTERES =
  "Hola, estoy interesado en sus productos. ¿Me pueden enviar el catálogo y los precios, por favor?";
