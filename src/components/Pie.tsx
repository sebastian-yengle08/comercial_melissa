import Link from "next/link";
import { NEGOCIO, urlWhatsApp } from "@/lib/config";

const enlace = "text-suave transition-colors hover:text-tinta";

/** Directorio: mismo lienzo, mitad izquierda casi vacía y tres columnas de enlaces a la derecha. */
export function Pie() {
  const wa = urlWhatsApp();
  const tel = `tel:+51${NEGOCIO.telefono.replace(/\s/g, "")}`;
  return (
    <footer className="px-5 pb-[104px] pt-10 md:px-8 md:pb-6">
      <div className="mx-auto grid max-w-[1496px] gap-10 md:grid-cols-2">
        <div className="flex flex-col justify-between gap-8">
          <p className="text-[16px] font-medium leading-tight">
            {NEGOCIO.nombre}
            <span className="block font-normal text-suave">Insumos para calzado por docena</span>
          </p>
          <p className="max-w-[320px] text-[14px] leading-[1.4] text-suave">
            {NEGOCIO.direccion}. Recoge en tienda o pide delivery.
          </p>
        </div>
        <nav aria-label="Directorio" className="grid grid-cols-3 gap-5 text-[14px] leading-[1.4]">
          <div>
            <p className="font-medium">Tienda</p>
            <ul role="list" className="mt-2 flex flex-col gap-2">
              <li>
                <Link href="/catalogo" className={enlace}>
                  Catálogo
                </Link>
              </li>
              <li>
                <Link href="/armar" className={enlace}>
                  Armar docena
                </Link>
              </li>
              <li>
                <Link href="/pedido" className={enlace}>
                  Mi pedido
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-medium">Comprar</p>
            <ul role="list" className="mt-2 flex flex-col gap-2">
              <li>
                <Link href="/#como-comprar" className={enlace}>
                  Cómo comprar
                </Link>
              </li>
              <li className="text-suave">Yape o transferencia</li>
              <li className="text-suave">Tienda o delivery</li>
            </ul>
          </div>
          <div>
            <p className="font-medium">Contacto</p>
            <ul role="list" className="mt-2 flex flex-col gap-2">
              {wa ? (
                <li>
                  <a href={wa} className={enlace}>
                    WhatsApp
                  </a>
                </li>
              ) : null}
              <li>
                <a href={tel} className={enlace}>
                  {NEGOCIO.telefono}
                </a>
              </li>
              <li className="text-suave">El Porvenir, Trujillo</li>
            </ul>
          </div>
        </nav>
      </div>
      <p className="mx-auto mt-10 max-w-[1496px] text-[14px] leading-[1.4] text-suave md:mt-16">
        © {new Date().getFullYear()} {NEGOCIO.nombre} S.A.C.
      </p>
    </footer>
  );
}
