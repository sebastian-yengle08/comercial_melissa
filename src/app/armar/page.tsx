import type { Metadata } from "next";
import Link from "next/link";
import { BandaFoto } from "@/components/BandaFoto";
import { Cabecera } from "@/components/Cabecera";
import { ImagenProducto } from "@/components/ImagenProducto";
import { NavInferior } from "@/components/NavInferior";
import { Pie } from "@/components/Pie";
import type { Categoria } from "@/data/muestras";
import { SERIE_NORMAL_FALSAS, SERIE_NORMAL_TACOS } from "@/domain/docena";
import { fraseComposicion } from "@/domain/frases";
import { leerCatalogo } from "@/lib/productos-repo";

export const metadata: Metadata = { title: "Armar docena · Consorcio Majoer" };

/** Sin repetir "12 pares": ya lo dice la introducción de esta página. */
const SERIE_TACOS = fraseComposicion(SERIE_NORMAL_TACOS, "base", { conTotal: false });
const SERIE_TALLAS = fraseComposicion(SERIE_NORMAL_FALSAS, "talla", { conTotal: false });

const OPCIONES: readonly {
  id: Categoria;
  titulo: string;
  base: string;
  serie: string;
}[] = [
  {
    id: "tacos",
    titulo: "Tacos",
    base: "Bases según el modelo",
    serie: SERIE_TACOS,
  },
  {
    id: "plataformas",
    titulo: "Plataformas",
    base: "Tallas 5 a 9",
    serie: SERIE_TALLAS,
  },
  {
    id: "falsas",
    titulo: "Falsas",
    base: "Tallas 5 a 9",
    serie: SERIE_TALLAS,
  },
];

export default async function PaginaArmar() {
  const PRODUCTOS = await leerCatalogo();
  return (
    <>
      <Cabecera />
      <main id="contenido" className="pb-28 md:pb-12">
        <BandaFoto titulo="¿Qué vas a armar?">
          <p className="entra mt-2 max-w-xl text-[17px] text-claro/85" style={{ "--i": 1 } as React.CSSProperties}>
            Una docena son 12 pares, siempre completos: izquierda y derecha. Elige el tipo y
            reparte los pares como necesites.
          </p>
        </BandaFoto>
        <div className="mx-auto max-w-[1180px] px-5 pt-8">
          <ul className="grid gap-4 md:grid-cols-3">
            {OPCIONES.map((o) => {
              const foto = PRODUCTOS.find((p) => p.categoria === o.id && p.fotoUrl)?.fotoUrl ?? null;
              return (
                <li key={o.id}>
                  <Link
                    href={`/catalogo?cat=${o.id}`}
                    className="group block overflow-hidden rounded-3xl border border-linea bg-tarjeta transition-transform duration-150 hover:-translate-y-0.5 focus-visible:-translate-y-0.5"
                  >
                    <ImagenProducto
                      src={foto}
                      alt={o.titulo}
                      categoria={o.id}
                      decorativa
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="aspect-[4/3] w-full"
                    />
                    <div className="p-5">
                      <h2 className="text-2xl">{o.titulo}</h2>
                      <p className="mt-1 text-[14px] font-medium text-suave">{o.base}</p>
                      <p className="mt-3 text-[14px] text-suave">
                        Serie normal: <span className="tabular-nums text-tinta">{o.serie}</span>
                      </p>
                      <span className="mt-4 inline-flex min-h-11 items-center font-semibold text-vino">
                        Elegir modelo <span aria-hidden="true" className="ml-1">→</span>
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          <p className="mt-6 text-[14px] text-suave">
            ¿Buscas huellas? Se piden por docena y marca, sin talla:{" "}
            <Link href="/catalogo?cat=huellas" className="font-semibold text-vino underline underline-offset-2">
              ver huellas
            </Link>
            .
          </p>
        </div>
      </main>
      <Pie />
      <NavInferior />
    </>
  );
}
