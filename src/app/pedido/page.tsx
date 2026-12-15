import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { VENTA_EN_LINEA } from "@/lib/config";
import { Cabecera } from "@/components/Cabecera";
import { NavInferior } from "@/components/NavInferior";
import { PedidoCliente } from "@/components/PedidoCliente";

export const metadata: Metadata = { title: "Mi pedido · Consorcio Majoer" };

export default function PaginaPedido() {
  // sin venta en línea, el pedido se cierra por WhatsApp: no hay carrito que mostrar
  if (!VENTA_EN_LINEA) redirect("/catalogo");
  return (
    <>
      <Cabecera />
      <main id="contenido" className="mx-auto max-w-[720px] px-5 pb-32 pt-6">
        <h1 className="text-4xl md:text-5xl">Mi pedido</h1>
        <div aria-hidden="true" className="cinta mb-5 mt-3 text-tinta/40" />
        <PedidoCliente />
      </main>
      <NavInferior />
    </>
  );
}
