import { useEffect, useState } from "react";

export type EstadoMarcas = { cargando: boolean; marcas: string[] };

/** Una sola consulta por carga de página. Si falla, se asume que no hay marcas. */
let promesa: Promise<string[]> | null = null;

function consultar(): Promise<string[]> {
  promesa ??= fetch("/api/marcas", { cache: "no-store" })
    .then((r) => (r.ok ? (r.json() as Promise<{ marcas?: unknown }>) : { marcas: [] }))
    .then((d) => (Array.isArray(d.marcas) ? d.marcas.filter((m): m is string => typeof m === "string") : []))
    .catch(() => []);
  return promesa;
}

/** Nombres de las marcas que la dueña cargó en el panel (sin stock ni ids). */
export function useMarcas(): EstadoMarcas {
  const [estado, setEstado] = useState<EstadoMarcas>({ cargando: true, marcas: [] });
  useEffect(() => {
    let vivo = true;
    // la lista puede cambiar en el panel: se vuelve a pedir cada vez que se abre la página
    promesa = null;
    consultar().then((marcas) => {
      if (vivo) setEstado({ cargando: false, marcas });
    });
    return () => {
      vivo = false;
    };
  }, []);
  return estado;
}
