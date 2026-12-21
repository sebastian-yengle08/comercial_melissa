import { useEffect, useState } from "react";

export type DatosProducto = {
  marca: string | null;
  gama: string | null;
  agotado: boolean;
  /** foto subida desde el panel; si es null se usa la del catálogo */
  fotoUrl: string | null;
};
type Mapa = Record<string, DatosProducto>;

const SIN_DATOS: DatosProducto = { marca: null, gama: null, agotado: false, fotoUrl: null };

/** Una sola consulta por carga de página, compartida por todas las tarjetas. */
let promesa: Promise<Mapa> | null = null;

function consultar(): Promise<Mapa> {
  promesa ??= fetch("/api/disponibilidad", { cache: "no-store" })
    .then((r) => (r.ok ? (r.json() as Promise<Mapa>) : {}))
    .catch(() => ({}));
  return promesa;
}

/**
 * Marca, gama y si está agotado un producto. Mientras llega la respuesta (o si falla)
 * se asume disponible y sin marca: el catálogo nunca se queda esperando.
 */
export function useDisponibilidad(slug: string): DatosProducto {
  const [datos, setDatos] = useState<DatosProducto>(SIN_DATOS);
  useEffect(() => {
    let vivo = true;
    consultar().then((m) => {
      if (vivo && m[slug]) setDatos(m[slug]);
    });
    return () => {
      vivo = false;
    };
  }, [slug]);
  return datos;
}
