import type { Categoria } from "@/data/muestras";

/**
 * Dibujo discreto que ocupa el lugar de la foto hasta que existan las reales.
 * Los colores de base siguen el sistema: base 4 beige, base 6 vino, base 8 tinta.
 */
export function GlifoProducto({ categoria, ancho = 86 }: { categoria: Categoria; ancho?: number }) {
  const alto = (ancho * 60) / 86;
  const props = { width: ancho, height: alto, viewBox: "0 0 86 60", "aria-hidden": true as const };

  if (categoria === "tacos") {
    return (
      <svg {...props}>
        <rect x="8" y="38" width="20" height="14" rx="3" className="fill-base4" />
        <rect x="33" y="14" width="20" height="38" rx="3" className="fill-vino" />
        <rect x="58" y="26" width="20" height="26" rx="3" className="fill-tinta" />
      </svg>
    );
  }
  if (categoria === "falsas") {
    return (
      <svg {...props}>
        {[4, 19, 49, 64].map((x) => (
          <rect key={x} x={x} y="34" width="12" height="18" rx="3" className="fill-base4" />
        ))}
        <rect x="34" y="14" width="12" height="38" rx="3" fill="var(--cat)" />
      </svg>
    );
  }
  if (categoria === "plataformas") {
    return (
      <svg {...props}>
        <path d="M8 30h30l14 10h26v6H8z" fill="var(--cat)" />
        <rect x="8" y="46" width="70" height="8" rx="2" className="fill-tinta" />
      </svg>
    );
  }
  if (categoria === "huellas") {
    return (
      <svg {...props}>
        <path d="M10 22c0-8 14-10 22-6 8-4 22-2 22 6 0 8-6 10-6 18s6 12-2 16c-8 2-12-4-18-4s-10 6-18 4c-8-4-2-8-2-16s2-10 2-18z" fill="var(--cat)" />
        <path d="M22 26h20M22 34h20M22 42h20" className="stroke-tinta" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (categoria === "bolsas") {
    return (
      <svg {...props}>
        <path d="M22 18h42l6 36H16z" fill="var(--cat)" />
        <path d="M32 18c0-10 22-10 22 0" fill="none" className="stroke-tinta" strokeWidth="3" strokeLinecap="round" />
        <rect x="16" y="46" width="54" height="8" className="fill-tinta" />
      </svg>
    );
  }
  if (categoria === "accesorios") {
    return (
      <svg {...props}>
        <rect x="38" y="6" width="10" height="48" rx="3" className="fill-tinta" />
        {[12, 22, 32, 42].map((y) => (
          <rect key={y} x="32" y={y} width="22" height="5" rx="2" fill="var(--cat)" />
        ))}
        <circle cx="43" cy="54" r="5" fill="var(--cat)" />
      </svg>
    );
  }
  if (categoria === "acabados") {
    return (
      <svg {...props}>
        <rect x="31" y="22" width="24" height="34" rx="6" className="fill-tinta" />
        <rect x="37" y="8" width="12" height="16" rx="2" fill="var(--cat)" />
        <rect x="31" y="34" width="24" height="12" fill="var(--cat)" />
      </svg>
    );
  }
  if (categoria === "pegamentos") {
    return (
      <svg {...props}>
        <rect x="28" y="16" width="30" height="40" rx="6" className="fill-tinta" />
        <rect x="36" y="6" width="14" height="12" rx="3" fill="var(--cat)" />
        <rect x="28" y="30" width="30" height="10" fill="var(--cat)" />
      </svg>
    );
  }
  // microporoso: plancha en el petróleo del producto; cartón conserva su color de cartón
  const cartones = categoria === "cartones";
  return (
    <svg {...props}>
      <path d="M8 34l35-15 35 15-35 15z" className={cartones ? "fill-carton" : undefined} fill={cartones ? undefined : "var(--cat)"} />
      <path d="M8 34v8l35 15 35-15v-8l-35 15z" className={cartones ? "fill-carton-lado" : "fill-tinta"} />
    </svg>
  );
}
