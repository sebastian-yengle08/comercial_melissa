import { BandaFoto } from "./BandaFoto";
import { Cabecera } from "./Cabecera";
import { NavInferior } from "./NavInferior";
import { Pie } from "./Pie";
import { NEGOCIO } from "@/lib/config";

/** Cuándo cambió por última vez el texto de Privacidad o de Términos. Actualizar al editarlos. */
const ACTUALIZADO = "29 de diciembre de 2026";

/** "Consorcio Majoer S.A.C.", con su RUC cuando se tenga. */
export const RAZON_SOCIAL = `${NEGOCIO.nombre} S.A.C.${NEGOCIO.ruc ? `, RUC ${NEGOCIO.ruc}` : ""}`;

/** Estructura común de las páginas de texto (términos, privacidad): banda con foto y columna de lectura. */
export function PaginaLegal({
  titulo,
  resumen,
  children,
}: {
  titulo: string;
  resumen: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Cabecera />
      <main id="contenido" className="pb-16">
        <BandaFoto titulo={titulo}>
          <p className="entra mt-2 max-w-xl text-[17px] text-claro/85" style={{ "--i": 1 } as React.CSSProperties}>
            {resumen}
          </p>
        </BandaFoto>
        <div className="mx-auto max-w-[720px] px-5 pt-10 text-[17px] leading-[1.65] text-tinta">
          {children}
          <p className="mt-10 text-[15px] text-suave">Última actualización: {ACTUALIZADO}.</p>
        </div>
      </main>
      <Pie />
      <NavInferior />
    </>
  );
}

/** Un apartado con su título; mantiene la jerarquía de encabezados de las páginas de texto. */
export function Apartado({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="mt-9 first:mt-0">
      <h2 className="font-display text-[26px] font-semibold leading-tight">{titulo}</h2>
      <div className="mt-2 flex flex-col gap-3 text-suave">{children}</div>
    </section>
  );
}
