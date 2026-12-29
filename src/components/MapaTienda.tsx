"use client";

import { useEffect, useRef, useState } from "react";
import { IconoLocal } from "./Iconos";

/**
 * Mapa del local. Google recibe datos de quien carga su mapa, así que no se carga solo:
 * hasta que la persona lo toca, aquí no hay ninguna conexión con Google.
 */
export function MapaTienda({ direccion }: { direccion: string }) {
  const [abierto, setAbierto] = useState(false);
  const marco = useRef<HTMLIFrameElement>(null);

  // el botón desaparece al tocarlo: el foco pasa al mapa para no perder el lugar con teclado
  useEffect(() => {
    if (abierto) marco.current?.focus({ preventScroll: true });
  }, [abierto]);

  if (abierto) {
    return (
      <iframe
        ref={marco}
        title={`Mapa: ${direccion}`}
        src={`https://www.google.com/maps?q=${encodeURIComponent(direccion)}&output=embed`}
        referrerPolicy="no-referrer-when-downgrade"
        className="min-h-[152px] w-full flex-1 border-0"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setAbierto(true)}
      className="group flex min-h-[152px] w-full flex-1 flex-col justify-between gap-3 bg-[radial-gradient(ellipse_90%_80%_at_90%_0%,rgb(184_101_31/0.55),transparent_70%),linear-gradient(150deg,#3a2417,#16100b)] p-4 text-left text-claro"
    >
      <span className="flex items-start gap-3">
        <IconoLocal size={26} className="mt-0.5 flex-none text-oro" />
        <span className="text-[16px] font-semibold leading-[1.4]">{direccion}</span>
      </span>
      <span>
        <span className="block text-[15px] font-semibold text-oro underline decoration-oro/50 underline-offset-4 group-hover:decoration-oro">
          Ver el mapa aquí
        </span>
        <span className="mt-0.5 block text-[13px] leading-[1.4] text-claro/80">
          Al tocarlo se carga Google Maps, que puede recibir datos de tu visita.
        </span>
      </span>
    </button>
  );
}
