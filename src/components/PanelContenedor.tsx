"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { VENTA_EN_LINEA } from "@/lib/config";
import { IconoBolsa, IconoCandado, IconoCasa, IconoChat, IconoCuadricula, IconoLocal } from "./Iconos";
import { PanelActividad } from "./PanelActividad";
import { PanelClave } from "./PanelClave";
import { PanelDosPasos } from "./PanelDosPasos";
import { PanelConsultas } from "./PanelConsultas";
import { PanelAyuda } from "./PanelAyuda";
import { PanelInicio } from "./PanelInicio";
import { PanelListas } from "./PanelListas";
import { PanelNegocio } from "./PanelNegocio";
import { PanelPedidos } from "./PanelPedidos";
import { type Enfoque, PanelProductos } from "./PanelProductos";

type Vista = "inicio" | "pedidos" | "productos" | "consultas" | "negocio" | "seguridad" | "ayuda";

// Sin venta en línea no entran pedidos: ese botón solo estorbaría.
const VISTAS: readonly { id: Vista; texto: string; icono: React.ReactNode }[] = [
  { id: "inicio", texto: "Inicio", icono: <IconoCasa /> },
  ...(VENTA_EN_LINEA ? [{ id: "pedidos" as const, texto: "Pedidos", icono: <IconoBolsa /> }] : []),
  { id: "productos", texto: "Productos", icono: <IconoCuadricula /> },
  { id: "consultas", texto: "Consultas", icono: <IconoChat /> },
  { id: "negocio", texto: "Negocio", icono: <IconoLocal /> },
  { id: "seguridad", texto: "Seguridad", icono: <IconoCandado /> },
];

/**
 * Marco del panel: arriba el nombre y "Salir"; en el celular las secciones van en una barra
 * fija abajo (al alcance del pulgar) y en pantallas grandes pasan a una fila bajo la cabecera.
 */
export function PanelContenedor() {
  const router = useRouter();
  const [vista, setVista] = useState<Vista>("inicio");
  const [sub, setSub] = useState<"lista" | "listas">("lista");
  // filtro con el que Inicio abre Productos; `n` fuerza a rehacer la lista aunque el filtro se repita
  const [enfoque, setEnfoque] = useState<{ n: number; e?: Enfoque }>({ n: 0 });

  async function salir() {
    await fetch("/api/panel/entrar", { method: "DELETE" });
    router.refresh();
  }

  function irAProductos(e: Enfoque) {
    setEnfoque((a) => ({ n: a.n + 1, e }));
    setSub("lista");
    setVista("productos");
    window.scrollTo({ top: 0 });
  }

  function elegir(v: Vista) {
    if (v === "productos" && vista !== "productos") setEnfoque((a) => ({ n: a.n + 1 }));
    setVista(v);
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-suave">Panel de la dueña</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => elegir("ayuda")}
            aria-current={vista === "ayuda" ? "page" : undefined}
            className="btn btn-suave aria-[current=page]:!bg-vino-10"
          >
            Ayuda
          </button>
          <button type="button" onClick={salir} className="btn btn-suave">
            Salir
          </button>
        </div>
      </div>

      <nav
        aria-label="Secciones del panel"
        className="max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-30 max-md:h-[72px] max-md:border-t max-md:border-linea max-md:bg-tarjeta max-md:pb-[env(safe-area-inset-bottom)] flex items-center justify-around md:justify-start md:gap-2"
      >
        {VISTAS.map((v) => {
          const on = vista === v.id;
          return (
            <button
              key={v.id}
              type="button"
              aria-current={on ? "page" : undefined}
              onClick={() => elegir(v.id)}
              className={`relative flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors md:min-h-12 md:flex-none md:flex-row md:gap-2 md:rounded-full md:px-5 md:text-[15px] max-md:h-full ${
                on
                  ? "text-vino md:bg-[linear-gradient(135deg,var(--color-vino-claro),var(--color-vino))] md:text-[#f6efe4]"
                  : "text-suave md:bg-vino-10 md:hover:bg-vino-20"
              }`}
            >
              {on && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 top-0 h-[3px] rounded-b-full bg-[linear-gradient(90deg,#b8651f,#f0b45c)] md:hidden"
                />
              )}
              {v.icono}
              {v.texto}
            </button>
          );
        })}
      </nav>

      {vista === "inicio" && <PanelInicio ir={irAProductos} />}
      {vista === "pedidos" && <PanelPedidos />}
      {vista === "consultas" && <PanelConsultas />}
      {vista === "negocio" && <PanelNegocio />}
      {vista === "seguridad" && (
        <div className="flex flex-col gap-6">
          <PanelClave />
          <PanelDosPasos />
          <PanelActividad />
        </div>
      )}
      {vista === "ayuda" && <PanelAyuda />}
      {vista === "productos" && (
        <>
          <div role="group" aria-label="Qué administrar" className="flex gap-2">
            <button type="button" className="chip" aria-pressed={sub === "lista"} onClick={() => setSub("lista")}>
              Productos
            </button>
            <button type="button" className="chip" aria-pressed={sub === "listas"} onClick={() => setSub("listas")}>
              Marcas y gamas
            </button>
          </div>
          {sub === "lista" ? <PanelProductos key={enfoque.n} inicial={enfoque.e} /> : <PanelListas />}
        </>
      )}
    </div>
  );
}
