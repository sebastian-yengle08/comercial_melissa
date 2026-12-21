"use client";

import { createContext, useContext, useMemo } from "react";
import { type DatosNegocio, NEGOCIO_POR_DEFECTO, type VistaNegocio, vistaNegocio } from "@/domain/negocio";

const Contexto = createContext<VistaNegocio | null>(null);

/** Reparte los datos del negocio (leídos en el servidor) a los botones que corren en el navegador. */
export function NegocioProvider({ datos, children }: { datos: DatosNegocio; children: React.ReactNode }) {
  const vista = useMemo(() => vistaNegocio(datos), [datos]);
  return <Contexto.Provider value={vista}>{children}</Contexto.Provider>;
}

/** Teléfono, dirección y enlaces de WhatsApp vigentes. Sin proveedor, usa los valores del código. */
export function useNegocio(): VistaNegocio {
  return useContext(Contexto) ?? vistaNegocio(NEGOCIO_POR_DEFECTO);
}
