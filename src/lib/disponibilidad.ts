import { useEffect, useSyncExternalStore } from "react";
import { datoVivo } from "./dato-vivo";

export type DatosProducto = {
  marca: string | null;
  gama: string | null;
  agotado: boolean;
  /** foto subida desde el panel; si es null se usa la del catálogo */
  fotoUrl: string | null;
};
type Mapa = Record<string, DatosProducto>;

const SIN_DATOS: DatosProducto = { marca: null, gama: null, agotado: false, fotoUrl: null };

/** Una sola consulta compartida por todas las tarjetas. Un {} es un fallo del servidor: no borra nada. */
export const disponibilidad = datoVivo<Mapa>("/api/disponibilidad", (cuerpo) =>
  Object.keys(cuerpo as Mapa).length ? (cuerpo as Mapa) : null,
);

/**
 * Marca, gama y si está agotado un producto. Mientras llega la respuesta (o si falla)
 * se asume disponible y sin marca: el catálogo nunca se queda esperando.
 */
export function useDisponibilidad(slug: string): DatosProducto {
  const mapa = useSyncExternalStore(disponibilidad.suscribir, disponibilidad.actual, () => null);
  useEffect(() => {
    if (!disponibilidad.actual()) void disponibilidad.refrescar();
  }, []);
  return mapa?.[slug] ?? SIN_DATOS;
}
