import { NEGOCIO, urlWhatsApp } from "@/lib/config";

export function Pie() {
  const wa = urlWhatsApp();
  return (
    <footer className="fondo-pie px-5 pb-[104px] pt-8 text-claro md:pb-10">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <p className="font-display text-2xl">{NEGOCIO.nombre}</p>
        <p className="text-[15px] text-claro/80">Insumos para calzado · {NEGOCIO.zona}</p>
        {wa ? (
          <a href={wa} className="btn border-[1.5px] border-claro text-claro">
            Escríbenos por WhatsApp
          </a>
        ) : null}
      </div>
      <p className="mx-auto mt-6 max-w-[1180px] text-[13px] text-claro/70">
        Foto de referencia vía Wikimedia Commons: hormas en Marrakech de Bernhard Holub (CC BY-SA 4.0).
      </p>
    </footer>
  );
}
