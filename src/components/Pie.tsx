import Link from "next/link";
import { NEGOCIO, VENTA_EN_LINEA } from "@/lib/config";
import { vistaNegocio } from "@/domain/negocio";
import { leerNegocio } from "@/lib/negocio";

const enlace = "text-claro/70 transition-colors hover:text-oro";

/** Pie de cuero: nombre y dirección a la izquierda, tres columnas de enlaces a la derecha. */
export async function Pie() {
  const negocio = vistaNegocio(await leerNegocio());
  const wa = negocio.urlInteres;
  const tel = `tel:+51${negocio.telefono}`;
  return (
    <footer className="cuero px-5 pb-[104px] pt-14 md:px-8 md:pb-8">
      <div className="mx-auto grid max-w-[1320px] gap-12 md:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col justify-between gap-8">
          <div>
            <p className="font-display text-[30px] leading-[1.05] md:text-[40px]">
              Consorcio <span className="texto-oro">Majoer</span>
            </p>
            <p className="mt-3 max-w-[360px] text-[15px] leading-[1.5] text-claro/70">
              Insumos para calzado por docena. {negocio.direccion}.
            </p>
          </div>
          {wa ? (
            <a href={wa} className="btn btn-oro btn-lg w-fit">
              Escríbenos por WhatsApp
            </a>
          ) : null}
        </div>
        <nav aria-label="Directorio" className="grid grid-cols-3 gap-5 text-[15px] leading-[1.4]">
          <div>
            <p className="font-semibold text-oro">Tienda</p>
            <ul role="list" className="mt-3 flex flex-col gap-2.5">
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
              {VENTA_EN_LINEA ? (
                <li>
                  <Link href="/pedido" className={enlace}>
                    Mi pedido
                  </Link>
                </li>
              ) : null}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-oro">Pedir</p>
            <ul role="list" className="mt-3 flex flex-col gap-2.5">
              <li>
                <Link href="/#como-comprar" className={enlace}>
                  Cómo pedir
                </Link>
              </li>
              <li className="text-claro/70">Recojo en tienda o delivery</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-oro">Contacto</p>
            <ul role="list" className="mt-3 flex flex-col gap-2.5">
              <li>
                <a href={wa ?? tel} className={enlace}>
                  {negocio.telefonoTexto}
                </a>
              </li>
              {negocio.horario ? <li className="text-claro/70">{negocio.horario}</li> : null}
              <li className="text-claro/70">El Porvenir, Trujillo</li>
            </ul>
          </div>
        </nav>
      </div>
      <div aria-hidden="true" className="cinta mx-auto mt-12 max-w-[1320px] text-claro/25" />
      <div className="mx-auto mt-4 flex max-w-[1320px] flex-wrap items-center justify-between gap-x-6 gap-y-1 text-[14px] leading-[1.4] text-claro/60">
        <p>
          © {new Date().getFullYear()} {NEGOCIO.nombre} S.A.C.
        </p>
        <ul role="list" className="flex gap-5">
          <li>
            <Link href="/terminos" className="inline-flex min-h-11 items-center transition-colors hover:text-oro">
              Términos y condiciones
            </Link>
          </li>
          <li>
            <Link href="/privacidad" className="inline-flex min-h-11 items-center transition-colors hover:text-oro">
              Privacidad
            </Link>
          </li>
          <li>
            {/* entrada del equipo: visible para quien la busca, sin competir con lo que ve el cliente */}
            <Link href="/panel" className="inline-flex min-h-11 items-center transition-colors hover:text-oro">
              Acceso del equipo
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
