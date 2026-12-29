"use client";

import { useEffect } from "react";
import { paginaDe } from "@/domain/consultas";

/**
 * Cuenta, sin guardar nada personal, cada vez que alguien toca un botón de WhatsApp del sitio.
 * Escucha los toques en todo el documento: cualquier enlace a wa.me cuenta, sin tocar cada botón.
 * El producto sale del atributo data-producto del enlace o, en la página de un producto, de la dirección.
 */
export function RastreoWhatsApp() {
  useEffect(() => {
    function alTocar(e: MouseEvent) {
      const a = (e.target as Element | null)?.closest?.("a[href^='https://wa.me/']") as HTMLAnchorElement | null;
      if (!a) return;
      const ruta = window.location.pathname;
      if (ruta.startsWith("/panel")) return;
      const deLaRuta = ruta.startsWith("/producto/") ? decodeURIComponent(ruta.split("/")[2] ?? "") : "";
      const producto = a.dataset.producto || deLaRuta || undefined;
      // keepalive: la petición termina aunque el navegador cambie a WhatsApp
      fetch("/api/consultas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pagina: paginaDe(ruta), producto }),
        keepalive: true,
      }).catch(() => {});
    }
    document.addEventListener("click", alTocar, true);
    return () => document.removeEventListener("click", alTocar, true);
  }, []);
  return null;
}
