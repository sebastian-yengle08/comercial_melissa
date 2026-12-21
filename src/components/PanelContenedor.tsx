"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { VENTA_EN_LINEA } from "@/lib/config";
import { PanelListas } from "./PanelListas";
import { PanelPedidos } from "./PanelPedidos";
import { PanelProductos } from "./PanelProductos";

type Vista = "pedidos" | "productos" | "listas";

// Sin venta en línea no entran pedidos: la pestaña solo estorbaría, y el panel abre en los productos.
const VISTAS: readonly { id: Vista; texto: string }[] = [
  ...(VENTA_EN_LINEA ? [{ id: "pedidos" as const, texto: "Pedidos" }] : []),
  { id: "productos", texto: VENTA_EN_LINEA ? "Productos y stock" : "Productos" },
  { id: "listas", texto: "Marcas y gamas" },
];

/** Cabecera del panel: cambia de vista y cierra la sesión. Sin barra lateral. */
export function PanelContenedor() {
  const router = useRouter();
  const [vista, setVista] = useState<Vista>(VISTAS[0].id);

  async function salir() {
    await fetch("/api/panel/entrar", { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="etiqueta text-suave">Panel de la dueña</p>
        <button type="button" onClick={salir} className="btn btn-suave">
          Salir
        </button>
      </div>
      <nav aria-label="Secciones del panel" className="sin-barra -mx-5 flex gap-2 overflow-x-auto px-5">
        {VISTAS.map((v) => (
          <button
            key={v.id}
            type="button"
            className="chip"
            aria-pressed={vista === v.id}
            onClick={() => setVista(v.id)}
          >
            {v.texto}
          </button>
        ))}
      </nav>

      {vista === "pedidos" && <PanelPedidos />}
      {vista === "productos" && <PanelProductos />}
      {vista === "listas" && <PanelListas />}
    </div>
  );
}
