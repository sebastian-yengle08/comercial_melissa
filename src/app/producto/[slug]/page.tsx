import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArmadorDocena } from "@/components/ArmadorDocena";
import { SelectorHuella } from "@/components/SelectorHuella";
import { nombreProducto } from "@/data/muestras";
import { leerCatalogo, obtenerProductoCat } from "@/lib/productos-repo";

export async function generateStaticParams() {
  return (await leerCatalogo()).filter((p) => p.unidadVenta === "docena").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = await obtenerProductoCat(slug);
  if (!p) return { title: "Producto" };
  // las huellas no se arman por pares: se piden por docena y marca
  const accion = p.eje ? "Armar docena de" : "Pedir";
  return { title: `${accion} ${nombreProducto(p)} · Consorcio Majoer` };
}

export default async function PaginaProducto({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const producto = await obtenerProductoCat(slug);
  if (!producto || producto.unidadVenta !== "docena") notFound();
  // las huellas se piden por docena y marca; lo demás se arma por pares
  if (producto.categoria === "huellas") {
    return (
      <main id="contenido">
        <SelectorHuella producto={producto} />
      </main>
    );
  }
  if (!producto.eje) notFound();
  return (
    <main id="contenido">
      <ArmadorDocena producto={producto} />
    </main>
  );
}
