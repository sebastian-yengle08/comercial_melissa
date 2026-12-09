import Image from "next/image";
import Link from "next/link";
import { Cabecera } from "@/components/Cabecera";
import { ImagenProducto } from "@/components/ImagenProducto";
import { NavInferior } from "@/components/NavInferior";
import { Pie } from "@/components/Pie";
import { CATEGORIAS, PRODUCTOS } from "@/data/muestras";
import { TarjetaProducto } from "@/components/TarjetaProducto";

const PASOS = [
  { n: "1", titulo: "Elige", texto: "Modelo y medida a la vista. El precio te lo confirmamos antes de pagar." },
  { n: "2", titulo: "Arma tu docena", texto: "Serie normal con un toque, o par por par." },
  { n: "3", titulo: "Paga y recibe", texto: "Yape o transferencia. Recoge en tienda o pide delivery." },
] as const;

const CUENTA = new Map<string, number>();
for (const p of PRODUCTOS) CUENTA.set(p.categoria, (CUENTA.get(p.categoria) ?? 0) + 1);

const ATAJOS = CATEGORIAS.map((c) => ({
  cat: c.id,
  texto: c.etiqueta,
  n: CUENTA.get(c.id) ?? 0,
  // la foto real del primer producto que la tiene; sin foto, el dibujo de la categoría
  foto: PRODUCTOS.find((p) => p.categoria === c.id && p.fotoUrl)?.fotoUrl ?? null,
}));

const ICONO = {
  catalogo: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </>
  ),
  docena: (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
    </>
  ),
  pago: (
    <>
      <path d="M4 7a2 2 0 012-2h11v3" />
      <path d="M4 7v10a2 2 0 002 2h13a1 1 0 001-1v-8a1 1 0 00-1-1H6a2 2 0 01-2-2z" />
      <circle cx="16.5" cy="13.5" r="1.1" />
    </>
  ),
  tienda: (
    <>
      <path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
} as const;

const BENEFICIOS = [
  { icono: "catalogo", titulo: `${PRODUCTOS.length} productos`, texto: `en ${CATEGORIAS.length} categorías` },
  { icono: "docena", titulo: "12 pares por docena", texto: "Arma la serie o par por par" },
  { icono: "pago", titulo: "Yape o transferencia", texto: "Te avisamos cuando esté listo" },
  { icono: "tienda", titulo: "Tienda o delivery", texto: "Sánchez Carrión 861 A, El Porvenir" },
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
        {/* Primera pantalla: el arte ocupa el hero y el texto se funde con él por la izquierda. */}
        <section className="fondo-pie relative isolate overflow-hidden text-claro">
          {/* En móvil el arte va arriba y se desvanece hacia el texto; en escritorio llena la derecha. */}
          <div className="entra relative aspect-[16/10] w-full md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-[72%]">
            <Image
              src="/hero-banco.jpg"
              alt="Banco de taller de calzado con luz cálida: horma de madera, cinta métrica, tacos y plataformas, plantillas de corcho y retazos de cuero."
              fill
              priority
              sizes="(min-width: 768px) 72vw, 100vw"
              className="object-cover object-[75%_50%] [mask-image:linear-gradient(to_bottom,#000_58%,transparent)] md:[mask-image:linear-gradient(to_right,transparent_0%,#000_46%)]"
            />
          </div>
          {/* velo oscuro bajo el texto: asegura el contraste donde el arte aún se ve */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-[62%] bg-gradient-to-r from-vino-oscuro/85 via-vino-oscuro/45 to-transparent md:block"
          />
          <div className="relative z-10 mx-auto flex max-w-[1180px] flex-col justify-center px-5 pb-20 pt-2 md:min-h-[620px] md:pb-28 md:pt-16">
            <div className="md:max-w-[560px]">
              <h1 className="entra text-[clamp(46px,5.6vw,82px)] leading-[1.02]" style={{ "--i": 1 } as React.CSSProperties}>
                Insumos para calzado, <span className="italic text-oro">por docena.</span>
                <svg viewBox="0 0 300 12" aria-hidden="true" className="mt-2 block h-3 w-[min(300px,70%)] text-oro">
                  <path d="M2 8 C70 1, 170 1, 298 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </h1>
              <p className="entra mt-6 max-w-[470px] text-[18px] leading-relaxed text-claro/90" style={{ "--i": 2 } as React.CSSProperties}>
                Tacos, falsas, plataformas, huellas, microporoso, cartón y pegamento. Una docena son 12 pares. Paga con Yape o
                transferencia. Recoge en tienda, en El Porvenir, Trujillo, o pide delivery.
              </p>
              <div className="entra mt-8 flex flex-wrap gap-3" style={{ "--i": 3 } as React.CSSProperties}>
                <Link href="/catalogo" className="btn btn-lg bg-oro text-vino">
                  Ver catálogo
                </Link>
                <Link href="/#como-comprar" className="btn btn-lg border-[1.5px] border-claro/80 text-claro">
                  Cómo comprar
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Lo esencial de comprar aquí, sobre el borde del hero */}
        <section aria-label="Cómo se compra" className="relative z-10 -mt-9 px-5 md:-mt-10">
          <ul
            role="list"
            className="mx-auto grid max-w-[1100px] grid-cols-2 gap-x-3 gap-y-5 rounded-[28px] border border-dashed border-beige/50 bg-[var(--color-tarjeta)] px-5 py-5 shadow-[0_24px_50px_-24px_rgb(42_26_17/0.5)] md:grid-cols-4 md:rounded-full md:px-10 md:py-4"
          >
            {BENEFICIOS.map((b) => (
              <li key={b.titulo} className="flex items-center gap-3">
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="size-9 flex-none fill-none stroke-beige"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {ICONO[b.icono]}
                </svg>
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold leading-tight tabular-nums">{b.titulo}</span>
                  <span className="mt-0.5 hidden text-[14px] leading-tight text-suave md:block">{b.texto}</span>
                </span>
              </li>
            ))}
          </ul>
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
                <ImagenProducto
                  src={a.foto}
                  alt={a.texto}
                  categoria={a.cat}
                  decorativa
                  glifo={104}
                  sizes="(min-width: 768px) 20vw, 50vw"
                  className="h-[140px] w-full"
                />
                <div className="flex items-center justify-between px-3.5 py-3">
                  <span>
                    <span className="block font-display text-[20px] leading-none">{a.texto}</span>
                    <span className="mt-1 block text-[14px] text-suave">{a.n} productos</span>
                  </span>
                  <span aria-hidden="true" className="font-bold text-vino">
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
              <Link href="/armar" className="btn btn-lg btn-vino mt-6">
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
