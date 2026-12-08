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
      <div className="mx-auto flex h-14 max-w-[1180px] items-center justify-between gap-3 px-5 md:h-[72px]">
        <Logo />
        <nav aria-label="Principal" className="hidden gap-1 text-[15px] font-medium md:flex">
          <EnlaceNav href="/catalogo">Catálogo</EnlaceNav>
          <EnlaceNav href="/catalogo?cat=tacos" coincide="/catalogo?cat=tacos">
            Armar docena
          </EnlaceNav>
          <EnlaceNav href="/#como-comprar">Cómo comprar</EnlaceNav>
        </nav>
        <ContadorCarrito />
      </div>
    </header>
  );
}
