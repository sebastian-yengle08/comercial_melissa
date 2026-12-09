import { NEGOCIO, urlWhatsApp } from "@/lib/config";

export function Pie() {
  const wa = urlWhatsApp();
  return (
    <footer className="fondo-pie px-5 pb-[104px] pt-8 text-claro md:pb-10">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <p className="font-display text-2xl">{NEGOCIO.nombre}</p>
        <div className="text-[15px] leading-relaxed text-claro/80">
          <p>Insumos para calzado</p>
          <p>{NEGOCIO.direccion}</p>
          <p>
            Recoge en tienda o pide delivery · Tel.{" "}
            <a href={`tel:+51${NEGOCIO.telefono.replace(/\s/g, "")}`} className="underline underline-offset-2">
              {NEGOCIO.telefono}
            </a>
          </p>
        </div>
        {wa ? (
          <a href={wa} className="btn border-[1.5px] border-claro text-claro">
            Escríbenos por WhatsApp
          </a>
        ) : null}
      </div>
    </footer>
  );
}
