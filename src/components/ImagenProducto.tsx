import Image from "next/image";
import type { Categoria } from "@/data/muestras";
import { GlifoProducto } from "./GlifoProducto";
import { IconoFoto } from "./Iconos";

/**
 * Marcador reemplazable de la foto del producto.
 * Con `src` muestra la foto real (Supabase Storage); sin ella, un marcador discreto.
 * Sin marcos ni tiras: la foto ocupa todo el espacio.
 *  - `neutro`: icono de cámara (pantalla grande del armador) en vez del dibujo del producto.
 *  - `decorativa`: el nombre ya está escrito al lado, así que no se repite al lector de pantalla.
 */
export function ImagenProducto({
  src,
  alt,
  categoria,
  className = "",
  glifo = 86,
  etiqueta,
  prioridad = false,
  sizes = "(min-width: 768px) 520px, 100vw",
  neutro = false,
  decorativa = false,
}: {
  src: string | null;
  alt: string;
  categoria: Categoria;
  className?: string;
  glifo?: number;
  etiqueta?: string;
  prioridad?: boolean;
  /** tamaño real en pantalla: evita bajar fotos enormes para una miniatura */
  sizes?: string;
  neutro?: boolean;
  decorativa?: boolean;
}) {
  if (src) {
    return (
      <div className={`cat-${categoria} relative overflow-hidden bg-[var(--cat-fondo)] ${className}`}>
        <Image
          src={src}
          alt={decorativa ? "" : alt}
          fill
          priority={prioridad}
          sizes={sizes}
          className="object-contain mix-blend-multiply"
        />
      </div>
    );
  }
  return (
    <div
      {...(decorativa
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": `Foto pendiente de ${alt}` })}
      className={`cat-${categoria} flex flex-col items-center justify-center gap-2 bg-[radial-gradient(ellipse_70%_80%_at_75%_20%,rgb(184_101_31/0.45),transparent_70%),linear-gradient(145deg,#2a1a11,#1f4a40)] ${className}`}
    >
      {neutro ? (
        <IconoFoto size={glifo} className="text-claro/50" />
      ) : (
        // silueta clara del producto sobre el degradado: se ve como diseño, no como error de carga
        <span className="opacity-35 [filter:brightness(0)_invert(1)]">
          <GlifoProducto categoria={categoria} ancho={glifo} />
        </span>
      )}
      {etiqueta ? <span className="text-xs text-claro/80">{etiqueta}</span> : null}
    </div>
  );
}
