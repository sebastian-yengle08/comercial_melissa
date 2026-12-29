/**
 * WhatsApp de respaldo (9 dígitos, sin el 51). Lo que la dueña guarda en el panel (sección Negocio)
 * tiene prioridad; este valor solo se usa mientras no haya nada guardado o si la base no responde.
 */
const DESDE_ENTORNO = (process.env.NEXT_PUBLIC_WHATSAPP || "51924303858").replace(/\D/g, "");
/** Quien armó y mantiene el sistema: su contacto aparece en la ayuda del panel de la dueña. */
export const SOPORTE = { nombre: "Sebastián Yengle", telefono: "989338316", telefonoTexto: "989 338 316" } as const;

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

/** Dirección pública del sitio, para el mapa del sitio y la vista previa al compartir. Cambiar al tener dominio propio. */
export const URL_SITIO = (process.env.NEXT_PUBLIC_URL_SITIO || "https://consorcio-majoer.vercel.app").replace(/\/+$/, "");

export const NEGOCIO = {
  nombre: "Consorcio Majoer",
  /** 11 dígitos. Vacío hasta que la dueña lo entregue: nunca se inventa. Con dato, sale en Privacidad y Términos. */
  ruc: "" as string,
  zona: "Sánchez Carrión, El Porvenir, Trujillo",
  direccion: "Calle Sánchez Carrión 861 A, El Porvenir, Trujillo",
  /** el mismo número de WhatsApp, para escribirlo como texto */
  telefono: "924 303 858",
} as const;

/** Mensaje con el que se abre el chat cuando la persona entra desde un botón general de WhatsApp. */
export const MENSAJE_INTERES =
  "Hola, estoy interesado en sus productos. ¿Me pueden enviar el catálogo y los precios, por favor?";
