"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { disponibilidad } from "@/lib/disponibilidad";
import { listaMarcas } from "@/lib/marcas";

const CADA_MS = 30_000;

/**
 * Trae los cambios que la dueña hace en el panel sin que el cliente recargue: cada 30 s
 * mientras la página está a la vista y al volver a ella. Lo que ya marcó no se pierde.
 * El panel queda fuera: tiene sus propias consultas.
 */
export function ActualizacionAutomatica() {
  const router = useRouter();
  const enPanel = usePathname().startsWith("/panel");

  useEffect(() => {
    if (enPanel) return;
    let ultima = Date.now();
    function actualizar() {
      // una pestaña oculta no consulta; volver varias veces seguidas tampoco
      if (document.visibilityState !== "visible" || Date.now() - ultima < 5_000) return;
      ultima = Date.now();
      void disponibilidad.refrescar();
      void listaMarcas.refrescar();
      router.refresh();
    }
    const reloj = setInterval(actualizar, CADA_MS);
    document.addEventListener("visibilitychange", actualizar);
    window.addEventListener("focus", actualizar);
    return () => {
      clearInterval(reloj);
      document.removeEventListener("visibilitychange", actualizar);
      window.removeEventListener("focus", actualizar);
    };
  }, [enPanel, router]);

  return null;
}
