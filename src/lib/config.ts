/**
 * WhatsApp de respaldo (9 dígitos, sin el 51). Lo que la dueña guarda en el panel (sección Negocio)
 * tiene prioridad; este valor solo se usa mientras no haya nada guardado o si la base no responde.
 */
const DESDE_ENTORNO = (process.env.NEXT_PUBLIC_WHATSAPP || "51924303858").replace(/\D/g, "");
export const TELEFONO_POR_DEFECTO =
  DESDE_ENTORNO.length === 11 && DESDE_ENTORNO.startsWith("51") ? DESDE_ENTORNO.slice(2) : DESDE_ENTORNO;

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
