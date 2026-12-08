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
  // primero los que tienen foto real: una fila de dibujos genéricos no vende
  productos: PRODUCTOS.filter((p) => p.categoria === c.id)
    .sort((a, b) => Number(Boolean(b.fotoUrl)) - Number(Boolean(a.fotoUrl)))
    .slice(0, 4),
}));

export default function Inicio() {
  return (
    <>
      <Cabecera />
      <main id="contenido">
        {/* Primera pantalla: el único bloque vino, con acceso directo a las categorías. */}
        <section className="fondo-marca relative overflow-hidden text-claro">
          <div className="mx-auto grid max-w-[1180px] items-center gap-8 px-5 py-14 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-6 md:py-20">
            <div>
              <h1 className="entra text-[clamp(44px,5.6vw,80px)] leading-[1.02]" style={{ "--i": 1 } as React.CSSProperties}>
                Insumos para calzado, <span className="text-oro">por docena.</span>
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
            <div className="entra relative md:scale-[1.12]" style={{ "--i": 3 } as React.CSSProperties}>
              <div aria-hidden="true" className="absolute inset-[12%] rounded-full bg-oro/25 blur-3xl" />
              <Image
                src="/hero-taller.webp"
                alt="Piezas de calzado sobre la mesa de trabajo: tacón de aguja, taco, planta con su chapa, suela, tapas de tacón y un calibrador."
                width={1344}
                height={756}
                priority
                sizes="(min-width: 1180px) 650px, (min-width: 768px) 55vw, 100vw"
                className="relative h-auto w-full [filter:drop-shadow(0_22px_28px_rgb(0_0_0/0.45))]"
              />
            </div>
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
                    <span className="mt-1 block text-[14px] text-suave">{a.n} productos</span>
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
              <Link href={`/catalogo?cat=${f.id}`} className="inline-flex min-h-12 items-center font-semibold text-vino">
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
            <div className="group relative aspect-[4/3] max-h-[300px] w-full overflow-hidden rounded-2xl md:max-h-none">
              <Image
                src="/fotos/taco9t752alpeso.jpeg"
                alt="Taco negro de tacón alto con tapilla marrón"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-contain mix-blend-multiply transition-transform duration-[600ms] ease-out group-hover:scale-[1.03]"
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
