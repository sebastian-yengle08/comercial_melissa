import Image from "next/image";

/**
 * Cabecera de las páginas interiores: la misma foto del taller que la portada,
 * oscurecida con degradado cuero, y el título encima.
 */
export function BandaFoto({ titulo, children }: { titulo: string; children?: React.ReactNode }) {
  return (
    <div className="relative isolate overflow-hidden bg-vino-oscuro text-claro">
      <Image
        src="/hero-banco.jpg"
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-cover object-[70%_50%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgb(19_11_7/0.94)_15%,rgb(19_11_7/0.7)_55%,rgb(31_74_64/0.5))]"
      />
      <div className="mx-auto max-w-[1180px] px-5 pb-8 pt-9 md:pb-12 md:pt-14">
        <h1 className="entra text-[38px] leading-[1.05] text-claro md:text-6xl">{titulo}</h1>
        {children}
      </div>
    </div>
  );
}
