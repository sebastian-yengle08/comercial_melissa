/**
 * Variantes de portada para elegir viendo. Ruta TEMPORAL: se borra cuando se decida una.
 *   /variantes/a  Taller   — detalles del oficio (cinta métrica, etiqueta de caja, sello)
 *   /variantes/b  Imprenta — contraste editorial (bloques vino, números grandes, filetes)
 *   /variantes/c  Vitrina  — producto protagonista y profundidad
 * Las tres llevan grano de papel, y usan el mismo texto y los mismos productos de la portada.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cabecera } from "@/components/Cabecera";
import { GlifoProducto } from "@/components/GlifoProducto";
import { NavInferior } from "@/components/NavInferior";
import { Pie } from "@/components/Pie";
import type { Categoria } from "@/data/muestras";

export const metadata: Metadata = { title: "Variantes de portada", robots: { index: false } };

const ATAJOS: ReadonlyArray<{ cat: Categoria; texto: string }> = [
  { cat: "tacos", texto: "Tacos" },
  { cat: "falsas", texto: "Falsas" },
  { cat: "plataformas", texto: "Plataformas" },
  { cat: "microporoso", texto: "Microporoso" },
  { cat: "cartones", texto: "Cartones" },
  { cat: "pegamentos", texto: "Pegamentos" },
];

const PASOS = [
  { n: "1", titulo: "Elige", texto: "Modelo, medida y precio a la vista." },
  { n: "2", titulo: "Arma tu docena", texto: "Serie normal con un toque, o par por par." },
  { n: "3", titulo: "Paga y recoge", texto: "Yape o transferencia. Te avisamos cuando esté listo." },
] as const;

function Chips() {
  return (
    <nav aria-label="Ir a un producto" className="mt-5 flex flex-wrap gap-2">
      {ATAJOS.map((a) => (
        <Link key={a.cat} href={`/catalogo?cat=${a.cat}`} className={`chip gap-2 cat-${a.cat}`}>
          <span aria-hidden="true" className="punto-cat" />
          {a.texto}
        </Link>
      ))}
    </nav>
  );
}

function Botones({ claro = false }: { claro?: boolean }) {
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <Link href="/catalogo" className={`btn btn-lg ${claro ? "bg-fondo text-vino" : "btn-vino"}`}>
        Ver catálogo
      </Link>
      <Link
        href="/catalogo?cat=tacos"
        className={`btn btn-lg ${claro ? "border-[1.5px] border-fondo text-fondo" : "btn-borde"}`}
      >
        Elegir mi docena
      </Link>
    </div>
  );
}

/** Serie normal de tacos dibujada como en la portada actual. */
function BarrasSerie({ alto = 150 }: { alto?: number }) {
  return (
    <svg viewBox="0 0 300 150" aria-hidden="true" style={{ height: alto }} className="w-full">
      <rect x="40" y="86" width="52" height="34" rx="5" className="fill-base4" />
      <rect x="124" y="30" width="52" height="90" rx="5" className="fill-vino" />
      <rect x="208" y="52" width="52" height="68" rx="5" className="fill-tinta" />
      <g fontSize="13" fontWeight="700" textAnchor="middle" className="fill-tinta font-sans">
        <text x="66" y="140">Base 4</text>
        <text x="150" y="140">Base 6</text>
        <text x="234" y="140">Base 8</text>
        <text x="66" y="78">2 pares</text>
        <text x="150" y="22">6 pares</text>
        <text x="234" y="44">4 pares</text>
      </g>
    </svg>
  );
}

/* ---------------- A · Taller ---------------- */
function VarianteA() {
  return (
    <main id="contenido">
      <section className="grano mx-auto max-w-[1180px] px-5 pb-10 pt-8 text-tinta md:pt-12">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="etiqueta text-vino">Insumos para calzado · El Porvenir</p>
            <h1 className="mt-3 text-[clamp(44px,6vw,76px)] leading-[1.02]">
              Todo lo que lleva tu zapato.
              <br />
              <span className="text-vino">Por docena.</span>
            </h1>
            <p className="mt-4 max-w-[460px] text-[16.5px] leading-relaxed text-tinta/85">
              Falsas, plataformas, microporoso, cartón, tacos y pegamento en un solo lugar. Arma tu
              serie, paga con Yape o transferencia y recoge en tienda.
            </p>
            <Botones />
            <Chips />
          </div>

          {/* etiqueta de caja: la serie normal como si viniera pegada en la caja */}
          <div className="relative mx-auto w-full max-w-[420px] rotate-[1.2deg]">
            <div className="sombra-pieza relative overflow-hidden rounded-[10px] border-2 border-tinta bg-[#f3ecdd]">
              <div className="flex items-center justify-between border-b-2 border-tinta bg-tinta px-4 py-2 text-fondo">
                <span className="etiqueta !text-[12px]">Comercial Melissa</span>
                <span className="etiqueta !text-[12px]">Caja de 1 docena</span>
              </div>
              <div className="punzonado-oscuro p-4">
                <p className="font-display text-[26px] leading-none">Tacos · serie normal</p>
                <BarrasSerie />
              </div>
              <div className="border-t-2 border-dashed border-tinta/60 py-2.5 pl-4 pr-24 text-[13px] font-bold">
                12 pares · base 4, 6 y 8 · tapilla camel o negra
              </div>
            </div>
            <div className="sello absolute -bottom-7 -right-2 bg-fondo text-vino sombra-pieza">
              <span className="text-[26px]">12</span>
              <span className="-mt-3 text-[11px] tracking-widest">PARES</span>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="cinta mt-10 text-tinta/50" />
      </section>

      <section className="mx-auto max-w-[1180px] px-5 pb-14">
        <p className="etiqueta text-suave">Tu serie de siempre</p>
        <h2 className="mt-1.5 text-[clamp(34px,5vw,52px)] leading-none">Cada producto, como lo compras.</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
          {ATAJOS.map((a) => (
            <Link
              key={a.cat}
              href={`/catalogo?cat=${a.cat}`}
              className={`cat-${a.cat} tarjeta tarjeta-enlace group overflow-hidden`}
            >
              <div className="punzonado-oscuro grid h-[104px] place-items-center bg-[var(--cat-fondo)]">
                <GlifoProducto categoria={a.cat} ancho={92} />
              </div>
              <div className="flex items-center justify-between gap-2 px-3.5 py-3">
                <span className="font-display text-[22px] leading-none">{a.texto}</span>
                <span aria-hidden="true" className="font-bold text-[var(--cat)]">→</span>
              </div>
              <div aria-hidden="true" className="h-1.5 bg-[var(--cat)]" />
            </Link>
          ))}
        </div>
      </section>

      <section className="grano grano-claro punzonado bg-vino text-fondo">
        <div className="mx-auto max-w-[1180px] px-5 py-14">
          <p className="etiqueta text-beige">Cómo comprar</p>
          <h2 className="mt-1.5 text-[clamp(34px,5vw,52px)] leading-none">Tres pasos y listo.</h2>
          <ol role="list" className="mt-8 grid gap-4 md:grid-cols-3">
            {PASOS.map((p) => (
              <li key={p.n} className="rounded-[16px] border border-fondo/25 bg-vino-oscuro/70 p-5">
                <span aria-hidden="true" className="font-display text-[54px] leading-none text-beige">{p.n}</span>
                <h3 className="mt-2 text-[26px]">{p.titulo}</h3>
                <p className="mt-1 text-[14.5px] text-fondo/85">{p.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}

/* ---------------- B · Imprenta ---------------- */
function VarianteB() {
  return (
    <main id="contenido">
      <section className="grano grano-claro relative overflow-hidden bg-vino text-fondo">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 top-2 select-none font-display text-[clamp(220px,52vw,520px)] leading-none text-fondo/[0.07]"
        >
          12
        </div>
        <div className="relative mx-auto max-w-[1180px] px-5 pb-12 pt-10 md:pb-16 md:pt-16">
          <p className="etiqueta text-beige">Insumos para calzado · El Porvenir</p>
          <div aria-hidden="true" className="mt-3 h-px w-full bg-beige/50" />
          <h1 className="mt-6 text-[clamp(48px,8vw,104px)] leading-[0.98]">
            Todo lo que
            <br />
            lleva tu zapato.
            <br />
            <span className="italic text-beige">Por docena.</span>
          </h1>
          <p className="mt-5 max-w-[480px] text-[17px] leading-relaxed text-fondo/85">
            Falsas, plataformas, microporoso, cartón, tacos y pegamento. Arma tu serie, paga con Yape o
            transferencia y recoge en tienda.
          </p>
          <Botones claro />
          <div aria-hidden="true" className="mt-10 h-px w-full bg-beige/50" />
          <ul role="list" className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[14px] font-semibold text-fondo/90">
            {ATAJOS.map((a) => (
              <li key={a.cat}>
                <Link href={`/catalogo?cat=${a.cat}`} className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline">
                  <span aria-hidden="true" className="inline-block size-2.5 rounded-full" style={{ background: "var(--color-beige)" }} />
                  {a.texto}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-5 py-14">
        <div className="grid gap-y-0 md:grid-cols-3">
          {[
            { n: "01", cat: "tacos" as Categoria, t: "Tacos", d: "2 pares de base 4, 6 de base 6 y 4 de base 8." },
            { n: "02", cat: "falsas" as Categoria, t: "Falsas", d: "2 de talla 5, 2 de 6, 4 de 7, 2 de 8 y 2 de 9." },
            { n: "03", cat: "plataformas" as Categoria, t: "Plataformas", d: "Por docena y por talla." },
          ].map((x, i) => (
            <Link
              key={x.cat}
              href={`/catalogo?cat=${x.cat}`}
              className={`cat-${x.cat} group block border-t-2 border-tinta py-6 md:py-2 md:pr-7 ${i > 0 ? "md:border-l md:border-l-tinta/30 md:pl-7" : ""}`}
            >
              <span aria-hidden="true" className="font-display text-[clamp(64px,9vw,104px)] leading-none text-[var(--cat)]">
                {x.n}
              </span>
              <h2 className="mt-1 text-[34px] leading-none">{x.t}</h2>
              <p className="mt-2 text-[14.5px] text-suave">{x.d}</p>
              <span className="mt-3 inline-flex min-h-11 items-center font-bold text-[var(--cat)] group-hover:underline">
                Ver {x.t.toLowerCase()} →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="grano bg-beige text-tinta">
        <div className="mx-auto max-w-[1180px] px-5 py-14">
          <p className="etiqueta text-vino">Cómo comprar</p>
          <h2 className="mt-1.5 text-[clamp(36px,6vw,64px)] leading-none">Tres pasos y listo.</h2>
          <ol role="list" className="mt-8 grid gap-0 md:grid-cols-3">
            {PASOS.map((p, i) => (
              <li
                key={p.n}
                className={`flex gap-5 border-t-2 border-tinta py-6 md:flex-col md:gap-2 md:py-4 md:pr-8 ${i > 0 ? "md:border-l md:border-l-tinta/30 md:pl-8" : ""}`}
              >
                <span aria-hidden="true" className="font-display text-[64px] leading-none text-vino">{p.n}</span>
                <div>
                  <h3 className="text-[28px]">{p.titulo}</h3>
                  <p className="mt-1 text-[15px] text-tinta/80">{p.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}

/* ---------------- C · Vitrina ---------------- */
function VarianteC() {
  return (
    <main id="contenido">
      <section className="grano mx-auto max-w-[1180px] px-5 pb-10 pt-8 md:pt-12">
        <p className="etiqueta text-vino">Insumos para calzado · El Porvenir</p>
        <h1 className="mt-3 max-w-[760px] text-[clamp(44px,6.5vw,84px)] leading-[1.02]">
          Todo lo que lleva tu zapato. <span className="text-vino">Por docena.</span>
        </h1>

        {/* escaparate: la pieza grande, con foto pendiente y sombra */}
        <div className="relative mt-7">
          <div className="sombra-pieza relative overflow-hidden rounded-[28px] bg-ilustracion">
            <div className="punzonado-oscuro grid min-h-[300px] place-items-center px-4 py-8 md:min-h-[420px]">
              <div className="w-full max-w-[640px]">
                <BarrasSerie alto={230} />
              </div>
            </div>
            <div className="absolute left-4 top-4 rounded-[10px] bg-vino px-2.5 py-1 text-[12px] font-bold text-white">
              Docena · serie normal
            </div>
          </div>
          <div className="sombra-pieza absolute -bottom-5 right-4 w-[min(260px,70%)] rounded-[18px] bg-tarjeta p-3.5 md:right-8">
            <p className="font-display text-[20px] leading-none">Tacos Gucci x5</p>
            <p className="mt-1 text-[13px] text-suave">12 pares · tapilla camel o negra</p>
            <Link href="/catalogo?cat=tacos" className="btn btn-vino mt-2.5 w-full !min-h-11">
              Armar docena
            </Link>
          </div>
        </div>

        <p className="mt-12 max-w-[520px] text-[16.5px] leading-relaxed text-tinta/85">
          Falsas, plataformas, microporoso, cartón, tacos y pegamento en un solo lugar. Arma tu serie, paga con
          Yape o transferencia y recoge en tienda.
        </p>
        <Botones />
      </section>

      <section className="py-10">
        <div className="mx-auto max-w-[1180px] px-5">
          <h2 className="text-[clamp(32px,5vw,48px)] leading-none">Elige por producto</h2>
        </div>
        <div className="sin-barra mt-5 flex snap-x gap-3 overflow-x-auto px-5 pb-6 md:mx-auto md:max-w-[1180px] md:flex-wrap md:overflow-visible">
          {ATAJOS.map((a) => (
            <Link
              key={a.cat}
              href={`/catalogo?cat=${a.cat}`}
              className={`cat-${a.cat} sombra-pieza snap-start flex-none overflow-hidden rounded-[22px] bg-tarjeta`}
              style={{ width: 168 }}
            >
              <div className="grid h-[132px] place-items-center bg-[var(--cat-fondo)]">
                <GlifoProducto categoria={a.cat} ancho={112} />
              </div>
              <div className="flex items-center justify-between px-3.5 py-3">
                <span className="font-display text-[22px] leading-none">{a.texto}</span>
                <span aria-hidden="true" className="font-bold text-[var(--cat)]">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grano grano-claro bg-tinta text-fondo">
        <div className="mx-auto max-w-[1180px] px-5 py-14">
          <p className="etiqueta text-beige">Cómo comprar</p>
          <h2 className="mt-1.5 text-[clamp(34px,5vw,52px)] leading-none">Tres pasos y listo.</h2>
          <ol role="list" className="mt-8 grid gap-3 md:grid-cols-3">
            {PASOS.map((p) => (
              <li key={p.n} className="sombra-pieza rounded-[20px] bg-fondo p-5 text-tinta">
                <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-vino font-display text-[22px] text-white">
                  {p.n}
                </span>
                <h3 className="mt-3 text-[26px]">{p.titulo}</h3>
                <p className="mt-1 text-[14.5px] text-suave">{p.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}

export default async function Variante({ params }: { params: Promise<{ v: string }> }) {
  const { v } = await params;
  const contenido = v === "a" ? <VarianteA /> : v === "b" ? <VarianteB /> : v === "c" ? <VarianteC /> : null;
  if (!contenido) notFound();
  return (
    <>
      <Cabecera />
      {contenido}
      <Pie />
      <NavInferior />
    </>
  );
}
