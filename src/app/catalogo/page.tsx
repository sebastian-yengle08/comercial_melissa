import type { Metadata } from "next";
import { Cabecera } from "@/components/Cabecera";
import { CatalogoCliente } from "@/components/CatalogoCliente";
import { NavInferior } from "@/components/NavInferior";
import { Pie } from "@/components/Pie";
import { CATEGORIAS, PRODUCTOS, type Categoria } from "@/data/muestras";

export const metadata: Metadata = { title: "Catálogo · Consorcio Majoer" };

const VALIDAS: readonly string[] = CATEGORIAS.map((c) => c.id);

export default async function PaginaCatalogo({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  const { cat } = await searchParams;
  const inicial = cat && VALIDAS.includes(cat) ? (cat as Categoria) : "todos";

  return (
    <>
      <Cabecera />
      <main id="contenido" className="pb-10">
        <div className="border-b border-linea bg-gradient-to-r from-vino-10 via-[color-mix(in_oklab,var(--color-beige)_26%,var(--color-fondo))] to-fondo">
          <div className="mx-auto max-w-[1180px] px-5 pb-6 pt-8 md:pt-12">
            <h1 className="entra text-[38px] leading-[1.05] md:text-6xl">Catálogo</h1>
            <p className="entra mt-2 text-[16px] text-suave" style={{ "--i": 1 } as React.CSSProperties}>
              Todo lo que lleva tu zapato, por docena, plancha o unidad.
              {PRODUCTOS.some((p) => p.precioCentimos == null)
                ? " Te confirmamos el precio al recibir tu pedido, antes de pagar."
                : ""}
            </p>
          </div>
        </div>
        <div>
          <CatalogoCliente key={inicial} productos={PRODUCTOS} inicial={inicial} />
        </div>
      </main>
      <Pie />
      <NavInferior />
    </>
  );
}
