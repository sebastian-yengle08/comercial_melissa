import { NEGOCIO, urlWhatsApp, VENTA_EN_LINEA } from "@/lib/config";
import { ContadorCarrito } from "./ContadorCarrito";
import { EnlaceNav } from "./EnlaceNav";
import { Logo } from "./Logo";

/**
 * Barra fija: papel cálido con un hilo de oro debajo.
 * Mientras la venta sea por WhatsApp, la acción principal es escribirnos; con venta en línea, la bolsa.
 */
export function Cabecera() {
  const wa = urlWhatsApp("Hola, quiero hacer un pedido.");
  return (
    <header className="barra-superior sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-3 px-5 md:px-8">
        <Logo />
        <nav aria-label="Principal" className="hidden items-center gap-1 text-[15px] font-semibold md:flex">
          <EnlaceNav href="/catalogo">Catálogo</EnlaceNav>
          <EnlaceNav href="/armar">Armar docena</EnlaceNav>
          <EnlaceNav href="/#como-comprar">{VENTA_EN_LINEA ? "Cómo comprar" : "Cómo pedir"}</EnlaceNav>
          {VENTA_EN_LINEA ? (
            <ContadorCarrito />
          ) : wa ? (
            <a href={wa} className="btn btn-oro ml-3 !min-h-11 px-5">
              Pedir por WhatsApp
            </a>
          ) : null}
        </nav>
        {VENTA_EN_LINEA ? (
          <span className="md:hidden">
            <ContadorCarrito />
          </span>
        ) : wa ? (
          // WhatsApp ya está en la barra de abajo: aquí, la otra vía, llamar
          <a
            href={`tel:+51${NEGOCIO.telefono.replace(/\s/g, "")}`}
            aria-label={`Llamar al ${NEGOCIO.telefono}`}
            className="marco-grad grid size-11 place-items-center rounded-full md:hidden"
          >
            <span className="grid size-full place-items-center rounded-full bg-fondo">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-vino" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
              </svg>
            </span>
          </a>
        ) : null}
      </div>
    </header>
  );
}
