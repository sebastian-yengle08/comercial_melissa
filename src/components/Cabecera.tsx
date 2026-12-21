import { VENTA_EN_LINEA } from "@/lib/config";
import { vistaNegocio } from "@/domain/negocio";
import { leerNegocio } from "@/lib/negocio";
import { ContadorCarrito } from "./ContadorCarrito";
import { EnlaceNav } from "./EnlaceNav";
import { Logo } from "./Logo";

/**
 * Barra fija: papel cálido con un hilo de oro debajo.
 * Mientras la venta sea por WhatsApp, la acción principal es escribirnos; con venta en línea, la bolsa.
 */
export async function Cabecera() {
  const wa = vistaNegocio(await leerNegocio()).urlInteres;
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
              Escríbenos por WhatsApp
            </a>
          ) : null}
        </nav>
        {VENTA_EN_LINEA ? (
          <span className="md:hidden">
            <ContadorCarrito />
          </span>
        ) : null /* en celular, WhatsApp ya está en la barra de abajo: arriba solo el logo */}
      </div>
    </header>
  );
}
