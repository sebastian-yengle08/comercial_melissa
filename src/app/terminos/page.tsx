import type { Metadata } from "next";
import { Apartado, PaginaLegal } from "@/components/PaginaLegal";
import { NEGOCIO } from "@/lib/config";
import { vistaNegocio } from "@/domain/negocio";
import { leerNegocio } from "@/lib/negocio";

export const metadata: Metadata = { title: "Términos y condiciones · Consorcio Majoer" };

// Texto base con lo que el sitio hace hoy. La dueña debe revisarlo (y un abogado) antes de publicar el sitio.
export default async function PaginaTerminos() {
  const negocio = vistaNegocio(await leerNegocio());
  return (
    <PaginaLegal
      titulo="Términos y condiciones"
      resumen="Cómo funciona este sitio y cómo se hacen los pedidos."
    >
      <Apartado titulo="Quiénes somos">
        <p>
          Este sitio es del {NEGOCIO.nombre} S.A.C. Nuestro local está en {negocio.direccion}.
        </p>
      </Apartado>
      <Apartado titulo="Catálogo y precios">
        <p>
          El catálogo muestra los productos que trabajamos. Las fotos son referenciales. Los precios no se publican en el
          sitio: te los informamos por WhatsApp, según el producto, la cantidad y la disponibilidad del momento.
        </p>
      </Apartado>
      <Apartado titulo="Cómo se hace un pedido">
        <p>
          Los pedidos se hacen por WhatsApp. Un pedido queda acordado cuando te confirmamos el precio, la disponibilidad y
          la forma de entrega, y tú aceptas.
        </p>
        <p>Una docena son 12 pares, siempre completos: izquierda y derecha.</p>
      </Apartado>
      <Apartado titulo="Entrega y pago">
        <p>
          Puedes recoger tu pedido en nuestro local o pedir delivery. El costo de envío y la forma de pago se coordinan
          por WhatsApp antes de cerrar el pedido.
        </p>
      </Apartado>
      <Apartado titulo="Problemas con tu pedido">
        <p>
          Si algo no llega como acordamos, escríbenos por WhatsApp al {negocio.telefonoTexto} y lo revisamos contigo.
        </p>
      </Apartado>
    </PaginaLegal>
  );
}
