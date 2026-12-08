import Image from "next/image";
import Link from "next/link";
import { Cabecera } from "@/components/Cabecera";
import { GlifoProducto } from "@/components/GlifoProducto";
import { NavInferior } from "@/components/NavInferior";
import { Pie } from "@/components/Pie";
import { ZapatoEnCapas } from "@/components/ZapatoEnCapas";
import { CATEGORIAS, PRODUCTOS } from "@/data/muestras";
import { TarjetaProducto } from "@/components/TarjetaProducto";

const PASOS = [
  { n: "1", titulo: "Elige", texto: "Modelo, medida y precio a la vista." },
  { n: "2", titulo: "Arma tu docena", texto: "Serie normal con un toque, o par por par." },
  { n: "3", titulo: "Paga y recoge", texto: "Yape o transferencia. Te avisamos cuando esté listo." },
] as const;

const CUENTA = new Map<string, number>();
for (const p of PRODUCTOS) CUENTA.set(p.categoria, (CUENTA.get(p.categoria) ?? 0) + 1);

const ATAJOS = CATEGORIAS.map((c) => ({ cat: c.id, texto: c.etiqueta, n: CUENTA.get(c.id) ?? 0 }));

const CIFRAS = [
  { valor: String(PRODUCTOS.length), texto: "productos en el catálogo" },
  { valor: String(CATEGORIAS.length), texto: "categorías de insumos" },
  { valor: "12", texto: "pares por docena" },
  { valor: "Yape", texto: "o transferencia, recoges en tienda" },
] as const;

/** Las tres categorías que más se arman por docena, con sus primeros modelos. */
const FILAS = CATEGORIAS.filter((c) => ["tacos", "falsas", "plataformas"].includes(c.id)).map((c) => ({
  ...c,
  total: CUENTA.get(c.id) ?? 0,
  productos: PRODUCTOS.filter((p) => p.categoria === c.id).slice(0, 4),
}));

export default function Inicio() {
  return (
    <>
      <Cabecera />
      <main id="contenido">
        {/* Primera pantalla: el único bloque vino, con acceso directo a las categorías. */}
        <section className="fondo-marca relative overflow-hidden text-claro">
          <div className="mx-auto max-w-[1180px] px-5 py-14 md:py-24">
            <div>
              <h1 className="entramax-w-[14ch] text-[clamp(44px,7vw,92px)] leading-[1.02]" style={{ "--i": 1 } as React.CSSProperties}>
                Insumos para calzado, <span className="text-beige">por docena.</span>
              </h1>
              <p className="entra mt-5 max-w-[560px] text-[18px] leading-relaxed text-claro/90" style={{ "--i": 2 } as React.CSSProperties}>
                Tacos, falsas, plataformas, huellas, microporoso, cartón y pegamento. Una docena son 12 pares. Paga con Yape o
                transferencia y recoge en tienda, en El Porvenir, Trujillo.
              </p>
              <div className="entra mt-7 flex flex-wrap gap-3" style={{ "--i": 3 } as React.CSSProperties}>
                <Link href="/catalogo" className="btn btn-lg bg-claro text-vino">
                  Ver catálogo
                </Link>
                <Link href="/#como-comprar" className="btn btn-lg border-[1.5px] border-claro text-claro">
                  Cómo comprar
                </Link>
              </div>
            </div>
            <nav
              aria-label="Categorías más pedidas"
              className="entra mt-12 flex flex-wrap items-center gap-2 border-t border-claro/20 pt-6"
              style={{ "--i": 4 } as React.CSSProperties}
            >
              <span className="mr-2 text-[15px] text-claro/70">Más pedido:</span>
              {ATAJOS.slice(0, 5).map((a) => (
                <Link key={a.cat} href={`/catalogo?cat=${a.cat}`} className="chip-hero">
                  {a.texto}
                  <span className="tabular-nums text-claro/60">{a.n}</span>
                </Link>
              ))}
            </nav>
          </div>
        </section>

        {/* Cifras reales del catálogo */}
        <section aria-label="El catálogo en cifras" className="border-b border-linea bg-gradient-to-r from-tarjeta via-vino-10 to-tarjeta">
          <dl className="mx-auto grid max-w-[1180px] grid-cols-2 divide-linea px-5 md:grid-cols-4 md:divide-x">
            {CIFRAS.map((c, i) => (
              <div key={c.texto} className={`px-4 py-5 md:px-6 ${i % 2 === 1 ? "border-l border-linea md:border-l-0" : ""} ${i === 0 ? "pl-0 md:pl-0" : ""}`}>
                <dt className="sr-only">{c.texto}</dt>
                <dd className="flex items-baseline gap-2">
                  <span className="font-display text-[22px] leading-none text-vino tabular-nums">{c.valor}</span>
                  <span className="text-[15px] text-suave">{c.texto}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Elegir por producto */}
        <section aria-labelledby="por-producto" className="mx-auto max-w-[1180px] px-5 py-14 md:py-20">
          <h2 id="por-producto" className="text-[clamp(30px,4vw,44px)] leading-tight">
            Elige por producto
          </h2>
          <nav aria-label="Ir a un producto" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {ATAJOS.map((a, i) => (
              <Link
                key={a.cat}
                href={`/catalogo?cat=${a.cat}`}
                style={{ "--i": i % 5 } as React.CSSProperties}
                className={`cat-${a.cat} revela tarjeta-enlace overflow-hidden border border-linea bg-tarjeta transition-transform duration-200 hover:-translate-y-0.5`}
              >
                <div className="grid h-[120px] place-items-center bg-[var(--cat-fondo)]">
                  <GlifoProducto categoria={a.cat} ancho={104} />
                </div>
                <div className="flex items-center justify-between px-3.5 py-3">
                  <span>
                    <span className="block font-display text-[20px] leading-none">{a.texto}</span>
                    <span className="mt-1 block text-[13px] text-suave">{a.n} productos</span>
                  </span>
                  <span aria-hidden="true" className="font-bold text-[var(--cat)]">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </nav>
        </section>

        {/* Filas de producto: los primeros modelos de cada categoría */}
        {FILAS.map((f) => (
          <section key={f.id} aria-labelledby={`fila-${f.id}`} className={`cat-${f.id} mx-auto max-w-[1180px] px-5 pb-12`}>
            <div className="revela flex items-baseline justify-between gap-4 border-b border-linea pb-3">
              <h2 id={`fila-${f.id}`} className="text-[clamp(26px,3.4vw,34px)] leading-none">
                {f.etiqueta}
              </h2>
              <Link href={`/catalogo?cat=${f.id}`} className="inline-flex min-h-11 items-center font-semibold text-vino">
                Ver los {f.total}
                <span aria-hidden="true">&nbsp;→</span>
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {f.productos.map((p, i) => (
                <div key={p.slug} className="revela" style={{ "--i": i } as React.CSSProperties}>
                  <TarjetaProducto producto={p} indice={i} />
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* Tu serie de siempre: dos fotos y las dos series que más se piden */}
        <section aria-labelledby="serie" className="fondo-arena border-t border-linea">
          <div className="mx-auto max-w-[1180px] px-5 py-14 md:py-20">
            <h2 id="serie" className="max-w-[640px] text-[clamp(30px,4vw,44px)] leading-tight">
              Cada producto, medido como lo compras.
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <article className="cat-tacos tarjeta overflow-hidden">
                <div className="bg-[var(--cat)] p-[18px] text-white">
                  <h3 className="text-[28px]">Tacos</h3>
                  <p className="mt-1 text-[16px] text-white/90">2 pares de base 4, 6 de base 6 y 4 de base 8</p>
                </div>
                <svg viewBox="0 0 300 130" aria-hidden="true" className="w-full bg-[var(--cat-fondo)]">
                  <rect x="40" y="76" width="44" height="30" rx="2" className="fill-base4" />
                  <rect x="128" y="30" width="44" height="76" rx="2" className="fill-vino" />
                  <rect x="216" y="50" width="44" height="56" rx="2" className="fill-tinta" />
                  <g fontSize="13" fontWeight="600" textAnchor="middle" className="fill-tinta font-sans">
                    <text x="62" y="124">Base 4</text>
                    <text x="150" y="124">Base 6</text>
                    <text x="238" y="124">Base 8</text>
                    <text x="62" y="68">2 pares</text>
                    <text x="150" y="22">6 pares</text>
                    <text x="238" y="42">4 pares</text>
                  </g>
                </svg>
                <div className="px-[18px] pb-[18px] pt-1.5">
                  <Link href="/catalogo?cat=tacos" className="inline-flex min-h-11 items-center font-semibold">
                    Ver tacos<span aria-hidden="true">&nbsp;→</span>
                  </Link>
                </div>
              </article>

              <article className="cat-falsas tarjeta overflow-hidden">
                <div className="bg-[var(--cat)] p-[18px] text-white">
                  <h3 className="text-[28px]">Falsas</h3>
                  <p className="mt-1 text-[16px] text-white/90">2 pares de talla 5, 2 de 6, 4 de 7, 2 de 8 y 2 de 9</p>
                </div>
                <svg viewBox="0 0 300 130" aria-hidden="true" className="w-full bg-[var(--cat-fondo)]">
                  <g className="fill-tinta">
                    <rect x="24" y="66" width="40" height="40" rx="2" />
                    <rect x="82" y="66" width="40" height="40" rx="2" />
                    <rect x="140" y="26" width="40" height="80" rx="2" />
                    <rect x="198" y="66" width="40" height="40" rx="2" />
                    <rect x="256" y="66" width="30" height="40" rx="2" />
                  </g>
                  <g fill="var(--cat)">
                    <rect x="24" y="66" width="40" height="8" rx="2" />
                    <rect x="82" y="66" width="40" height="8" rx="2" />
                    <rect x="140" y="26" width="40" height="8" rx="2" />
                    <rect x="198" y="66" width="40" height="8" rx="2" />
                    <rect x="256" y="66" width="30" height="8" rx="2" />
                  </g>
                  <g fontSize="13" fontWeight="600" textAnchor="middle" className="fill-tinta font-sans">
                    <text x="44" y="124">talla 5</text>
                    <text x="102" y="124">talla 6</text>
                    <text x="160" y="124">talla 7</text>
                    <text x="218" y="124">talla 8</text>
                    <text x="271" y="124">talla 9</text>
                    <text x="44" y="58" fontSize="13">2</text>
                    <text x="102" y="58" fontSize="13">2</text>
                    <text x="160" y="18" fontSize="13">4</text>
                    <text x="218" y="58" fontSize="13">2</text>
                    <text x="269" y="58" fontSize="13">2</text>
                  </g>
                </svg>
                <div className="px-[18px] pb-[18px] pt-1.5">
                  <Link href="/catalogo?cat=falsas" className="inline-flex min-h-11 items-center font-semibold">
                    Ver falsas<span aria-hidden="true">&nbsp;→</span>
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Capa por capa */}
        <section aria-labelledby="capas" className="mx-auto max-w-[1180px] px-5 py-14 md:py-20">
          <h2 id="capas" className="mb-8 text-[clamp(30px,4vw,44px)] leading-tight">
            Lo que lleva tu zapato, capa por capa.
          </h2>
          <ZapatoEnCapas />
        </section>

        {/* Cómo comprar */}
        <section id="como-comprar" aria-labelledby="como" className="fondo-arena scroll-mt-16 border-t border-linea">
          <div className="mx-auto grid max-w-[1180px] items-center gap-8 px-5 py-14 md:grid-cols-2 md:gap-12 md:py-20">
            <div className="group relative aspect-[4/3] overflow-hidden">
              <Image
                src="/fotos/hormas-mercado.jpg"
                alt="Hormas de calzado de madera ordenadas por tamaño sobre el empedrado"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div>
              <h2 id="como" className="text-[clamp(30px,4vw,44px)] leading-tight">
                Tres pasos y listo.
              </h2>
              <ol role="list" className="mt-6 divide-y divide-linea border-y border-linea">
                {PASOS.map((p) => (
                  <li key={p.n} className="flex gap-4 py-4">
                    <span aria-hidden="true" className="font-display text-[40px] leading-none text-vino">
                      {p.n}
                    </span>
                    <div>
                      <h3 className="text-[22px]">{p.titulo}</h3>
                      <p className="mt-0.5 text-[16px] text-suave">{p.texto}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link href="/catalogo?cat=tacos" className="btn btn-lg btn-vino mt-6">
                Armar mi docena
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Pie />
      <NavInferior />
    </>
  );
}
