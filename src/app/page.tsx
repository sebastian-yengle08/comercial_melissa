import Link from "next/link";
import { Cabecera } from "@/components/Cabecera";
import { GlifoProducto } from "@/components/GlifoProducto";
import { NavInferior } from "@/components/NavInferior";
import { Pie } from "@/components/Pie";
import { ZapatoEnCapas } from "@/components/ZapatoEnCapas";
import { CATEGORIAS } from "@/data/muestras";

const PASOS = [
  { n: "1", titulo: "Elige", texto: "Modelo, medida y precio a la vista." },
  { n: "2", titulo: "Arma tu docena", texto: "Serie normal con un toque, o par por par." },
  { n: "3", titulo: "Paga y recoge", texto: "Yape o transferencia. Te avisamos cuando esté listo." },
] as const;

const ATAJOS = CATEGORIAS.map((c) => ({ cat: c.id, texto: c.etiqueta }));

export default function Inicio() {
  return (
    <>
      <Cabecera />
      <main id="contenido">
        {/* Hero: bloque vino con grano y el 12 de la docena de fondo */}
        <section className="grano grano-claro relative overflow-hidden bg-vino text-fondo">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 top-2 select-none font-display text-[clamp(220px,52vw,520px)] leading-none text-fondo/[0.07]"
          >
            12
          </div>
          <div className="relative mx-auto max-w-[1180px] px-5 pb-12 pt-10 md:pb-16 md:pt-16">
            <p className="etiqueta entra text-beige">Insumos para calzado · El Porvenir</p>
            <div aria-hidden="true" className="mt-3 h-px w-full bg-beige/50" />
            <h1 className="entra mt-6 text-[clamp(48px,8vw,104px)] leading-[0.98]" style={{ "--i": 1 } as React.CSSProperties}>
              Todo lo que
              <br />
              lleva tu zapato.
              <br />
              <span className="italic text-beige">Por docena.</span>
            </h1>
            <p className="entra mt-5 max-w-[480px] text-[17px] leading-relaxed text-fondo/85" style={{ "--i": 2 } as React.CSSProperties}>
              Tacos, falsas, plataformas, huellas, microporoso, cartón, pegamento y más en un solo lugar. Arma tu serie, paga
              con Yape o transferencia y recoge en tienda.
            </p>
            <div className="entra mt-6 flex flex-wrap gap-3" style={{ "--i": 3 } as React.CSSProperties}>
              <Link href="/catalogo" className="btn btn-lg bg-fondo text-vino">
                Ver catálogo
              </Link>
              <Link href="/catalogo?cat=tacos" className="btn btn-lg border-[1.5px] border-fondo text-fondo">
                Elegir mi docena
              </Link>
            </div>
          </div>
        </section>

        {/* Cinta con el color de cada categoría */}
        <div aria-hidden="true" className="flex h-2.5">
          {CATEGORIAS.map((c) => (
            <span key={c.id} className={`cat-${c.id} flex-1 bg-[var(--cat)]`} />
          ))}
        </div>

        {/* Elegir por producto: fila deslizable en el celular */}
        <section aria-labelledby="por-producto" className="bg-arena py-10">
          <div className="mx-auto max-w-[1180px] px-5">
            <h2 id="por-producto" className="text-[clamp(32px,5vw,48px)] leading-none">
              Elige por producto
            </h2>
          </div>
          <nav
            aria-label="Ir a un producto"
            className="sin-barra mt-5 flex snap-x gap-3 overflow-x-auto px-5 pb-6 md:mx-auto md:max-w-[1180px] md:flex-wrap md:overflow-visible"
          >
            {ATAJOS.map((a) => (
              <Link
                key={a.cat}
                href={`/catalogo?cat=${a.cat}`}
                className={`cat-${a.cat} sombra-pieza tarjeta-enlace w-[168px] flex-none snap-start overflow-hidden rounded-[22px] bg-tarjeta`}
              >
                <div className="grid h-[132px] place-items-center bg-[var(--cat-fondo)]">
                  <GlifoProducto categoria={a.cat} ancho={112} />
                </div>
                <div className="flex items-center justify-between px-3.5 py-3">
                  <span className="font-display text-[22px] leading-none">{a.texto}</span>
                  <span aria-hidden="true" className="font-bold text-[var(--cat)]">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </nav>
        </section>

        {/* Tu serie de siempre */}
        <section aria-labelledby="serie" className="mx-auto max-w-[1180px] px-5 py-14">
          <p className="etiqueta text-suave">Tu serie de siempre</p>
          <h2 id="serie" className="mt-1.5 text-[clamp(36px,5vw,54px)] leading-none">
            Cada producto, medido como lo compras.
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <article className="cat-tacos tarjeta entra overflow-hidden" style={{ "--i": 0 } as React.CSSProperties}>
              <div className="bg-[var(--cat)] p-[18px] text-white">
                <h3 className="text-[28px]">Tacos</h3>
                <p className="mt-1 text-[13.5px] text-white/85">
                  Tu serie normal: 2 pares de base 4, 6 de base 6 y 4 de base 8
                </p>
              </div>
              <svg viewBox="0 0 300 130" aria-hidden="true" className="punzonado-oscuro w-full bg-[var(--cat-fondo)]">
                <rect x="40" y="76" width="44" height="30" rx="5" className="fill-base4" />
                <rect x="128" y="30" width="44" height="76" rx="5" className="fill-vino" />
                <rect x="216" y="50" width="44" height="56" rx="5" className="fill-tinta" />
                <g fontSize="13" fontWeight="700" textAnchor="middle" className="fill-tinta font-sans">
                  <text x="62" y="124">Base 4</text>
                  <text x="150" y="124">Base 6</text>
                  <text x="238" y="124">Base 8</text>
                  <text x="62" y="68">2 pares</text>
                  <text x="150" y="22">6 pares</text>
                  <text x="238" y="42">4 pares</text>
                </g>
              </svg>
              <div className="px-[18px] pb-[18px] pt-1.5">
                <Link href="/catalogo?cat=tacos" className="inline-flex min-h-11 items-center font-bold">
                  Ver tacos<span aria-hidden="true">&nbsp;→</span>
                </Link>
              </div>
            </article>

            <article className="cat-falsas tarjeta entra overflow-hidden" style={{ "--i": 1 } as React.CSSProperties}>
              <div className="bg-[var(--cat)] p-[18px] text-white">
                <h3 className="text-[28px]">Falsas</h3>
                <p className="mt-1 text-[13.5px] text-white/85">
                  Tu serie normal: 2 pares de talla 5, 2 de 6, 4 de 7, 2 de 8 y 2 de 9
                </p>
              </div>
              <svg viewBox="0 0 300 130" aria-hidden="true" className="punzonado-oscuro w-full bg-[var(--cat-fondo)]">
                <g className="fill-tinta">
                  <rect x="24" y="66" width="40" height="40" rx="5" />
                  <rect x="82" y="66" width="40" height="40" rx="5" />
                  <rect x="140" y="26" width="40" height="80" rx="5" />
                  <rect x="198" y="66" width="40" height="40" rx="5" />
                  <rect x="256" y="66" width="30" height="40" rx="5" />
                </g>
                <g fill="var(--cat)">
                  <rect x="24" y="66" width="40" height="8" rx="3" />
                  <rect x="82" y="66" width="40" height="8" rx="3" />
                  <rect x="140" y="26" width="40" height="8" rx="3" />
                  <rect x="198" y="66" width="40" height="8" rx="3" />
                  <rect x="256" y="66" width="30" height="8" rx="3" />
                </g>
                <g fontSize="13" fontWeight="700" textAnchor="middle" className="fill-tinta font-sans">
                  <text x="44" y="124">talla 5</text>
                  <text x="102" y="124">talla 6</text>
                  <text x="160" y="124">talla 7</text>
                  <text x="218" y="124">talla 8</text>
                  <text x="271" y="124">talla 9</text>
                  <text x="44" y="58" fontSize="11">2 pares</text>
                  <text x="102" y="58" fontSize="11">2 pares</text>
                  <text x="160" y="18" fontSize="11">4 pares</text>
                  <text x="218" y="58" fontSize="11">2 pares</text>
                  <text x="269" y="58" fontSize="11">2 pares</text>
                </g>
              </svg>
              <div className="px-[18px] pb-[18px] pt-1.5">
                <Link href="/catalogo?cat=falsas" className="inline-flex min-h-11 items-center font-bold">
                  Ver falsas<span aria-hidden="true">&nbsp;→</span>
                </Link>
              </div>
            </article>
          </div>
        </section>

        {/* Capa por capa */}
        <section aria-labelledby="capas" className="grano grano-claro bg-noche text-fondo">
          <div className="mx-auto max-w-[1180px] px-5 py-14">
            <p className="etiqueta text-beige">Qué lleva tu zapato</p>
            <h2 id="capas" className="mb-6 mt-1.5 text-[clamp(36px,5vw,54px)] leading-none">
              Capa por capa.
            </h2>
            <div className="text-tinta">
              <ZapatoEnCapas />
            </div>
          </div>
        </section>

        {/* Cómo comprar */}
        <section id="como-comprar" aria-labelledby="como" className="grano grano-claro punzonado scroll-mt-4 bg-vino text-fondo">
          <div className="mx-auto max-w-[1180px] px-5 py-14">
            <p className="etiqueta text-beige">Cómo comprar</p>
            <h2 id="como" className="mt-1.5 text-[clamp(36px,5vw,54px)] leading-none">
              Tres pasos y listo.
            </h2>
            <ol role="list" className="mt-8 grid gap-4 md:grid-cols-3">
              {PASOS.map((p) => (
                <li key={p.n} className="rounded-[16px] border border-fondo/25 bg-vino-oscuro/70 p-5">
                  <span aria-hidden="true" className="font-display text-[54px] leading-none text-beige">
                    {p.n}
                  </span>
                  <h3 className="mt-2 text-[26px]">{p.titulo}</h3>
                  <p className="mt-1 text-[14.5px] text-fondo/85">{p.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <Pie />
      <NavInferior />
    </>
  );
}
