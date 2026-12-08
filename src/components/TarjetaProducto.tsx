"use client";

import Link from "next/link";
import { ETIQUETA_UNIDAD, nombreProducto, type Producto } from "@/data/muestras";
import { formatearSoles } from "@/domain/precios";
import { useDisponibilidad } from "@/lib/disponibilidad";
import { BotonAgregar } from "./BotonAgregar";
import { ImagenProducto } from "./ImagenProducto";

export function TarjetaProducto({ producto, indice }: { producto: Producto; indice: number }) {
  const { marca, gama, agotado } = useDisponibilidad(producto.slug);
  const nombre = nombreProducto(producto);
  const precio = formatearSoles(producto.precioCentimos);
  const porDocena = producto.unidadVenta === "docena";

  return (
    <article
      className={`cat-${producto.categoria} tarjeta tarjeta-enlace entra flex flex-col overflow-hidden`}
      style={{ "--i": Math.min(indice, 8) } as React.CSSProperties}
    >
      {/* la foto va a ras de la tarjeta: sin marco propio */}
      <div className="relative">
        <ImagenProducto
          src={producto.fotoUrl}
          alt={nombre}
          categoria={producto.categoria}
          decorativa
          sizes="(min-width: 1024px) 280px, (min-width: 768px) 33vw, 50vw"
          className="aspect-[4/3] w-full"
        />
        <span className="absolute left-2 top-2 rounded-[10px] bg-vino px-2 py-[3px] text-[14px] font-bold text-oro">
          {ETIQUETA_UNIDAD[producto.unidadVenta]}
        </span>
        {agotado && (
          <span className="absolute right-2 top-2 rounded-[10px] bg-vino px-2 py-[3px] text-[14px] font-bold text-white">
            Agotado
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-2.5">
        {(marca || gama) && (
          <p className="etiqueta !text-[14px] text-[var(--cat)]">{[marca, gama].filter(Boolean).join(" · ")}</p>
        )}
        <h3 className="line-clamp-2 break-words font-display text-[21px] leading-[1.05]">{nombre}</h3>
        <p className="line-clamp-2 text-[14px] leading-snug text-suave">{producto.detalle}</p>
        <p className="text-base font-bold">
          {producto.precioCentimos == null ? <span className="text-[15px] font-semibold text-suave">Precio por confirmar</span> : precio}
          {porDocena ? <span className="block text-[14px] font-semibold text-suave">por docena</span> : null}
        </p>
        {agotado ? (
          <p className="btn btn-suave mt-auto !px-3 !font-bold text-suave">
            Agotado por ahora
          </p>
        ) : porDocena ? (
          <Link href={`/producto/${producto.slug}`} className="btn btn-vino mt-auto !px-3">
            {producto.categoria === "huellas" ? "Elegir marca" : "Armar docena"}
          </Link>
        ) : (
          <BotonAgregar slug={producto.slug} nombre={nombre} />
        )}
      </div>
    </article>
  );
}
