import type { Metadata } from "next";
import { BandaFoto } from "@/components/BandaFoto";
import { Cabecera } from "@/components/Cabecera";
import { CatalogoCliente } from "@/components/CatalogoCliente";
import { NavInferior } from "@/components/NavInferior";
import { Pie } from "@/components/Pie";
import { CATEGORIAS, type Categoria } from "@/data/muestras";
import { leerCatalogo } from "@/lib/productos-repo";

export const metadata: Metadata = { title: "Catálogo · Consorcio Majoer" };

const VALIDAS: readonly string[] = CATEGORIAS.map((c) => c.id);

export default async function PaginaCatalogo({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  const { cat } = await searchParams;
  const inicial = cat && VALIDAS.includes(cat) ? (cat as Categoria) : "todos";
  const PRODUCTOS = await leerCatalogo();

  return (
    <>
      <Cabecera />
      <main id="contenido" className="pb-10">
        <BandaFoto titulo="Catálogo">
          <p className="entra mt-2 max-w-xl text-[17px] text-claro/85" style={{ "--i": 1 } as React.CSSProperties}>
            Todo lo que lleva tu zapato, por docena, plancha o unidad.
            {PRODUCTOS.some((p) => p.precioCentimos == null)
              ? " Escríbenos por WhatsApp y te cotizamos."
              : ""}
          </p>
        </BandaFoto>
        <div>
          <CatalogoCliente key={inicial} productos={PRODUCTOS} inicial={inicial} />
        </div>
      </main>
      <Pie />
      <NavInferior />
    </>
  );
}
