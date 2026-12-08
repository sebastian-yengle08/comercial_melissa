import type { Metadata } from "next";
import { Cabecera } from "@/components/Cabecera";
import { NavInferior } from "@/components/NavInferior";
import { PedidoCliente } from "@/components/PedidoCliente";

export const metadata: Metadata = { title: "Mi pedido · Consorcio Majoer" };

export default function PaginaPedido() {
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
