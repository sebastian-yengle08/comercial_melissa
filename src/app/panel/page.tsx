import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Logo } from "@/components/Logo";
import { PanelEntrar } from "@/components/PanelEntrar";
import { PanelContenedor } from "@/components/PanelContenedor";
import { COOKIE_PANEL, panelConfigurado } from "@/lib/panel-auth";
import { sesionValida } from "@/lib/panel-clave";

export const metadata: Metadata = {
  title: "Panel · Consorcio Majoer",
  robots: { index: false, follow: false },
};

// depende de la cookie de cada visita: nunca se genera de antemano
export const dynamic = "force-dynamic";

export default async function PaginaPanel() {
  const jar = await cookies();
  const dentro = await sesionValida(jar.get(COOKIE_PANEL)?.value);

  return (
    <>
      <header className="mx-auto flex max-w-[880px] items-center px-5 py-4">
        <Logo />
      </header>
      <main className="mx-auto max-w-[880px] px-5 pb-28 pt-2 md:pb-16">
        {!panelConfigurado() ? (
          <div className="tarjeta mx-auto mt-10 max-w-[480px] p-6">
            <h1 className="text-3xl">El panel todavía no está activado</h1>
            <p className="mt-2 text-suave">
              Falta definir la clave de acceso (PANEL_CLAVE, de 8 caracteres o más) en el servidor.
            </p>
          </div>
        ) : dentro ? (
          <PanelContenedor />
        ) : (
          <PanelEntrar />
        )}
      </main>
    </>
  );
}
