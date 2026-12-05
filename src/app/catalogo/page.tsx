import type { Metadata } from "next";
import { Cabecera } from "@/components/Cabecera";
import { CatalogoCliente } from "@/components/CatalogoCliente";
import { NavInferior } from "@/components/NavInferior";
import { Pie } from "@/components/Pie";
import { PRODUCTOS, type Categoria } from "@/data/muestras";

export const metadata: Metadata = { title: "Catálogo · Comercial Melissa" };

const VALIDAS: readonly string[] = ["tacos", "falsas", "plataformas", "microporoso", "cartones", "pegamentos"];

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
        <div className="grano grano-claro relative overflow-hidden bg-vino pb-7 text-fondo">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -top-6 select-none font-display text-[200px] leading-none text-fondo/[0.07]"
          >
            12
          </div>
          <div className="relative mx-auto max-w-[1180px] px-5">
            <p className="etiqueta pt-5 text-beige">Comercial Melissa</p>
            <div aria-hidden="true" className="mt-2 h-px w-full bg-beige/50" />
            <h1 className="mt-3 text-[38px] leading-[1.05] md:text-6xl">Catálogo</h1>
            <p className="mt-1.5 text-[15px] text-fondo/85">
              Todo lo que lleva tu zapato, por docena, plancha o unidad.
            </p>
          </div>
        </div>
        <div className="pt-4">
          <CatalogoCliente key={inicial} productos={PRODUCTOS} inicial={inicial} />
        </div>
      </main>
      <Pie />
      <NavInferior />
    </>
  );
}
