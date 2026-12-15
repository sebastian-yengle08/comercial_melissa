import Link from "next/link";
import { ContadorCarrito } from "./ContadorCarrito";
import { EnlaceNav } from "./EnlaceNav";
import { Logo } from "./Logo";

/**
 * Barra fija y opaca en todas las pantallas, con una línea fina debajo.
 * Celular: logo y bolsa. Escritorio: logo, tres destinos y bolsa.
 */
export function Cabecera() {
  return (
    <header className="sticky top-0 z-40 border-b border-linea bg-fondo">
      <div className="mx-auto flex h-14 max-w-[1496px] items-center justify-between gap-3 px-5 md:px-8">
        <Logo />
        <nav aria-label="Principal" className="hidden items-center gap-1 text-[14px] font-medium md:flex">
          <EnlaceNav href="/catalogo">Catálogo</EnlaceNav>
          <EnlaceNav href="/#como-comprar">Cómo comprar</EnlaceNav>
          <Link href="/armar" className="btn btn-vino ml-2">
            Armar docena
          </Link>
        </nav>
        <ContadorCarrito />
      </div>
    </header>
  );
}
