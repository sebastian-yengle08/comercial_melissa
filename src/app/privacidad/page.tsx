import type { Metadata } from "next";
import { Apartado, PaginaLegal } from "@/components/PaginaLegal";
import { vistaNegocio } from "@/domain/negocio";
import { leerNegocio } from "@/lib/negocio";

export const metadata: Metadata = { title: "Privacidad · Consorcio Majoer" };

// Texto base con lo que el sitio hace hoy. La dueña debe revisarlo (y un abogado) antes de publicar el sitio.
export default async function PaginaPrivacidad() {
  const negocio = vistaNegocio(await leerNegocio());
  return (
    <PaginaLegal
      titulo="Privacidad"
      resumen="Qué datos recibimos, para qué los usamos y cómo pedir que los borremos."
    >
      <Apartado titulo="Qué datos recibimos">
        <p>
          Este sitio no te pide cuenta ni registro. Solo recibimos los datos que tú nos escribes por WhatsApp: tu nombre,
          tu número y el detalle de lo que quieres pedir.
        </p>
        <p>
          Además contamos, sin saber quién eres, cuántas veces se toca un botón de WhatsApp y desde qué página o producto.
          No guardamos tu dirección de internet, tu nombre ni tu número.
        </p>
      </Apartado>
      <Apartado titulo="Para qué los usamos">
        <p>
          Para responder tu consulta, cotizar y coordinar tu pedido y su entrega. No vendemos tus datos ni los usamos para
          otra cosa.
        </p>
      </Apartado>
      <Apartado titulo="Servicios de terceros">
        <p>
          WhatsApp es un servicio de Meta y se rige por sus propias condiciones. El mapa de la portada lo carga Google
          Maps, que puede recibir datos de tu visita.
        </p>
      </Apartado>
      <Apartado titulo="Tus derechos">
        <p>
          Puedes pedirnos ver, corregir o borrar los datos que nos diste, o dejar de recibir mensajes nuestros. Escríbenos
          por WhatsApp al {negocio.telefonoTexto}.
        </p>
      </Apartado>
    </PaginaLegal>
  );
}
