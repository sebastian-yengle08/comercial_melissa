import type { Metadata } from "next";
import Link from "next/link";
import { BandaFoto } from "@/components/BandaFoto";
import { Cabecera } from "@/components/Cabecera";
import { NavInferior } from "@/components/NavInferior";
import { Pie } from "@/components/Pie";

export const metadata: Metadata = { title: "Página no encontrada · Consorcio Majoer" };

export default function NoEncontrada() {
  return (
    <>
      <Cabecera />
      <main id="contenido" className="pb-16">
        <BandaFoto titulo="No encontramos esa página">
          <p className="mt-2 max-w-xl text-[17px] text-claro/85">
            Puede que el enlace esté mal escrito o que ese producto ya no esté en el catálogo.
          </p>
        </BandaFoto>
        <div className="mx-auto flex max-w-[1180px] flex-wrap gap-3 px-5 pt-8">
          <Link href="/catalogo" className="btn btn-vino btn-lg">
            Ver el catálogo
          </Link>
          <Link href="/" className="btn btn-borde btn-lg">
            Ir al inicio
          </Link>
        </div>
      </main>
      <Pie />
      <NavInferior />
    </>
  );
}
