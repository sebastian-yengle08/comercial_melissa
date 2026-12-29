import type { Metadata } from "next";
import { Apartado, PaginaLegal, RAZON_SOCIAL } from "@/components/PaginaLegal";
import { vistaNegocio } from "@/domain/negocio";
import { leerNegocio } from "@/lib/negocio";

export const metadata: Metadata = { title: "Privacidad · Consorcio Majoer" };

// Texto base con lo que el sitio hace hoy. La dueña debe revisarlo (y un abogado) antes de publicar el sitio.
// Hay que actualizarlo si se enciende la venta en línea (se guardarían nombre y teléfono de los pedidos),
// si se cambia de proveedor (hoy Vercel y Supabase, en Estados Unidos) o si se agrega medición o publicidad.
export default async function PaginaPrivacidad() {
  const negocio = vistaNegocio(await leerNegocio());
  return (
    <PaginaLegal
      titulo="Privacidad"
      resumen="Qué datos recibimos, para qué los usamos y cómo pedir que los borremos."
    >
      <Apartado titulo="Quién responde por tus datos">
        <p>
          {RAZON_SOCIAL}, con local en {negocio.direccion}. Para cualquier tema sobre tus datos, escríbenos por WhatsApp al{" "}
          <span className="whitespace-nowrap">{negocio.telefonoTexto}</span>.
        </p>
      </Apartado>
      <Apartado titulo="Qué datos recibimos">
        <p>
          Este sitio no te pide cuenta ni registro. Solo recibimos los datos que tú nos escribes por WhatsApp: tu nombre,
          tu número y el detalle de lo que quieres pedir.
        </p>
        <p>
          Además contamos, sin saber quién eres, cuántas veces se toca un botón de WhatsApp y desde qué página o producto.
          En ese conteo no guardamos tu dirección de internet, tu nombre ni tu número.
        </p>
      </Apartado>
      <Apartado titulo="Para qué los usamos">
        <p>
          Para responder tu consulta, cotizar y coordinar tu pedido y su entrega. No vendemos tus datos ni los usamos para
          otra cosa.
        </p>
        <p>
          Los usamos porque tú nos escribes y los necesitamos para atenderte, según la Ley N.° 29733, Ley de Protección de
          Datos Personales. Darlos es voluntario, pero sin ellos no podemos atender tu pedido.
        </p>
      </Apartado>
      <Apartado titulo="Cuánto tiempo los guardamos">
        <p>
          Los mensajes quedan en el WhatsApp del negocio mientras sirvan para atender tu pedido, o el tiempo que la ley nos
          obligue a conservarlos. El conteo de botones no dice quién eres, por eso no tiene fecha de borrado.
        </p>
      </Apartado>
      <Apartado titulo="Cookies y mapa">
        <p>
          A quienes visitan el catálogo no les ponemos cookies, ni de publicidad ni de medición. El mapa de la portada es de
          Google y solo se carga si lo tocas. Desde ese momento Google puede recibir datos de tu visita y usar sus propias
          cookies.
        </p>
      </Apartado>
      <Apartado titulo="Empresas que nos dan servicio">
        <p>
          El sitio funciona en los servidores de Vercel, y el catálogo y el conteo de botones se guardan en Supabase. Ambos
          están en Estados Unidos. Como en cualquier página, al visitarla tu dirección de internet pasa por el servidor que
          la muestra.
        </p>
        <p>WhatsApp es un servicio de Meta y se rige por sus propias condiciones.</p>
      </Apartado>
      <Apartado titulo="Cómo los cuidamos">
        <p>
          La conexión con este sitio va cifrada. La parte donde administramos el catálogo pide una clave, y la base de datos
          no está abierta al público.
        </p>
      </Apartado>
      <Apartado titulo="Tus derechos">
        <p>
          Puedes pedirnos ver, corregir o borrar los datos que nos diste, oponerte a que los usemos o dejar de recibir
          mensajes nuestros. Escríbenos por WhatsApp al <span className="whitespace-nowrap">{negocio.telefonoTexto}</span>.
        </p>
        <p>
          Si crees que no atendimos bien lo que pediste sobre tus datos, puedes acudir a la Autoridad Nacional de Protección
          de Datos Personales.
        </p>
      </Apartado>
    </PaginaLegal>
  );
}
