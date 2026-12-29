import { useEffect, useState, useSyncExternalStore } from "react";
import { datoVivo } from "./dato-vivo";

export type EstadoMarcas = { cargando: boolean; marcas: string[] };

export const listaMarcas = datoVivo<string[]>("/api/marcas", (cuerpo) => {
  const lista = (cuerpo as { marcas?: unknown }).marcas;
  return Array.isArray(lista) ? lista.filter((m): m is string => typeof m === "string") : null;
});

const NINGUNA: string[] = [];

/** Nombres de las marcas que la dueña cargó en el panel (sin stock ni ids). */
export function useMarcas(): EstadoMarcas {
  const marcas = useSyncExternalStore(listaMarcas.suscribir, listaMarcas.actual, () => null);
  const [respondio, setRespondio] = useState(false);
  useEffect(() => {
    let vivo = true;
    // la lista puede cambiar en el panel: se vuelve a pedir cada vez que se abre la página
    void listaMarcas.refrescar().then(() => {
      if (vivo) setRespondio(true);
    });
    return () => {
      vivo = false;
    };
  }, []);
  // si la consulta falla se asume que no hay marcas: la compra no se bloquea
  return { cargando: !respondio && marcas === null, marcas: marcas ?? NINGUNA };
}
