"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { VENTA_EN_LINEA } from "@/lib/config";
import { useNegocio } from "./NegocioContext";
import { IconoBolsa, IconoChat, IconoCuadricula, IconoMas } from "./Iconos";

/** Navegación inferior, solo en celular. */
export function NavInferior() {
  const ruta = usePathname();
  const { urlInteres: wa } = useNegocio();
  const item = (href: string, texto: string, icono: React.ReactNode) => {
    const on = ruta === href;
    return (
      <Link
        href={href}
        aria-current={on ? "page" : undefined}
        className={`flex min-h-11 min-w-[72px] flex-col items-center justify-center gap-0.5 text-xs font-semibold ${
          on ? "text-vino" : "text-suave"
        }`}
      >
        {icono}
        {texto}
      </Link>
    );
  };
  return (
    <nav
      aria-label="Principal en celular"
      className="fixed inset-x-0 bottom-0 z-30 flex h-[72px] items-center justify-around border-t border-linea bg-tarjeta pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {item("/catalogo", "Catálogo", <IconoCuadricula />)}
      {item("/armar", "Armar", <IconoMas />)}
      {VENTA_EN_LINEA && item("/pedido", "Mi pedido", <IconoBolsa />)}
      {wa ? (
        <a
          href={wa}
          className={`flex min-h-11 min-w-[72px] flex-col items-center justify-center gap-0.5 text-xs font-semibold ${
            VENTA_EN_LINEA ? "text-suave" : "text-vino"
          }`}
        >
          <IconoChat />
          WhatsApp
        </a>
      ) : null}
    </nav>
  );
}
