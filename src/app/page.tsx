import Image from "next/image";
import Link from "next/link";
import { Cabecera } from "@/components/Cabecera";
import { ImagenProducto } from "@/components/ImagenProducto";
import { NavInferior } from "@/components/NavInferior";
import { Pie } from "@/components/Pie";
import { TarjetaProducto } from "@/components/TarjetaProducto";
import { CATEGORIAS, PRODUCTOS } from "@/data/muestras";
import { NEGOCIO, urlWhatsApp } from "@/lib/config";

const CUENTA = new Map<string, number>();
for (const p of PRODUCTOS) CUENTA.set(p.categoria, (CUENTA.get(p.categoria) ?? 0) + 1);

const ATAJOS = CATEGORIAS.map((c) => ({
  cat: c.id,
  texto: c.etiqueta,
  n: CUENTA.get(c.id) ?? 0,
  // la foto real del primer producto que la tiene; sin foto, el dibujo de la categoría
  foto: PRODUCTOS.find((p) => p.categoria === c.id && p.fotoUrl)?.fotoUrl ?? null,
}));

/** Cifras reales del negocio, bajo el titular. */
const CIFRAS = [
  { valor: String(PRODUCTOS.length), texto: "productos en catálogo" },
  { valor: "12", texto: "pares por docena" },
  { valor: String(CATEGORIAS.length), texto: "categorías" },
] as const;

const PASOS = [
  { n: "1", titulo: "Elige", texto: "Mira el catálogo y arma tu docena: modelo, medida y pares." },
  { n: "2", titulo: "Escríbenos", texto: "Tu docena llega a nuestro WhatsApp ya armada. Te confirmamos precio y disponibilidad." },
  { n: "3", titulo: "Recoge o recibe", texto: "En tienda, en El Porvenir, o por delivery." },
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
  const wa = urlWhatsApp("Hola, quiero hacer un pedido.");
  return (
    <>
      <Cabecera />
      <main id="contenido">
        {/* Apertura: cuero con luces de caramelo y verde botella; titular grande y un arco de escaparate con la foto. */}
        <section className="cuero relative isolate overflow-hidden">
          <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 pb-16 pt-10 md:grid-cols-[1.1fr_0.9fr] md:gap-8 md:px-8 md:pb-24 md:pt-16">
            <div>
              <p className="entra flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.16em] text-oro">
                <span aria-hidden="true" className="h-px w-10 bg-[linear-gradient(90deg,#f0b45c,transparent)]" />
                El Porvenir · Trujillo
              </p>
              <h1 style={{ "--i": 1 } as React.CSSProperties} className="entra mt-6 font-display text-[46px] font-semibold leading-[0.98] tracking-[-0.025em] md:text-[88px]">
                Insumos para calzado, <span className="texto-oro">por docena.</span>
              </h1>
              <p
                style={{ "--i": 2 } as React.CSSProperties}
                className="entra mt-6 max-w-[520px] text-[17px] leading-[1.55] text-claro/80 md:text-[19px]"
              >
                Tacos, falsas, plataformas, huellas, microporoso, cartones y más. Mira el catálogo, arma tu docena y
                escríbenos por WhatsApp: te confirmamos precio y disponibilidad.
              </p>
              <div style={{ "--i": 3 } as React.CSSProperties} className="entra mt-8 flex flex-wrap gap-3">
                {wa ? (
                  <a href={wa} className="btn btn-oro cta">
                    Escríbenos por WhatsApp
                  </a>
                ) : null}
                <Link href="/catalogo" className="btn btn-claro cta">
                  Mirar el catálogo
                </Link>
              </div>
              <ul role="list" className="mt-12 grid max-w-[560px] grid-cols-3 gap-4 border-t border-claro/20 pt-6">
                {CIFRAS.map((c) => (
                  <li key={c.texto}>
                    <p className="numeral text-[40px] md:text-[52px]">{c.valor}</p>
                    <p className="mt-1 text-[13px] leading-[1.3] text-claro/70 md:text-[14px]">{c.texto}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-[440px]">
              <div className="marco-grad arco">
                <div className="arco relative aspect-[4/5] overflow-hidden">
                  <Image
                    src="/hero-banco.jpg"
                    alt="Banco de taller de calzado con luz cálida: horma de madera, cinta métrica, tacos y plataformas, plantillas de corcho y retazos de cuero."
                    fill
                    priority
                    sizes="(min-width: 768px) 440px, 90vw"
                    className="object-cover object-[68%_50%]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[linear-gradient(to_top,rgb(19_11_7/0.55),transparent_45%)]"
                  />
                </div>
              </div>
              <div
                role="img"
                aria-label="Una docena son 12 pares"
                className="sello absolute -bottom-5 -left-2 !h-[112px] !w-[112px] bg-[linear-gradient(145deg,#3a2517,#130b07)] text-oro md:-left-8"
              >
                <span>
                  <span className="block font-display text-[38px] font-semibold">12</span>
                  <span className="block text-[11px] uppercase tracking-[0.12em]">pares</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Marquesina: las categorías en movimiento sobre caramelo */}
        <div className="caramelo overflow-hidden py-3.5" aria-hidden="true">
          <div className="marquesina-pista">
            {[0, 1].map((copia) => (
              <ul key={copia} role="presentation" className="flex flex-none items-center">
                {CATEGORIAS.map((c) => (
                  <li key={c.id} className="flex items-center font-display text-[22px] font-semibold italic md:text-[28px]">
                    <span className="px-5 md:px-7">{c.etiqueta}</span>
                    <span className="text-[15px] opacity-60">◆</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* Catálogo por producto */}
        <section aria-labelledby="por-producto" className="papel px-5 pb-20 pt-20 md:px-8 md:pb-28 md:pt-28">
          <div className="mx-auto max-w-[1320px]">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-[640px]">
                <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-beige">Catálogo</p>
                <h2 id="por-producto" className="mt-3 font-display text-[40px] font-semibold leading-[1] tracking-[-0.02em] md:text-[64px]">
                  Elige por <span className="texto-cobre">producto</span>
                </h2>
                <p className="mt-4 text-[17px] leading-[1.55] text-suave">
                  Tacos, falsas, plataformas, huellas, microporoso, cartones y pegamentos. Cada modelo con su medida a la
                  vista; el precio te lo confirmamos por WhatsApp.
                </p>
              </div>
              <Link href="/catalogo" className="btn btn-vino cta w-fit">
                Ver catálogo
              </Link>
            </div>

            <nav aria-label="Ir a un producto" className="mt-14 grid grid-cols-2 gap-4 pb-10 sm:grid-cols-3 md:grid-cols-5 md:gap-x-5 md:gap-y-14">
              {ATAJOS.map((a, i) => (
                <Link
                  key={a.cat}
                  href={`/catalogo?cat=${a.cat}`}
                  className="group zoom-foto block md:[&:nth-child(even)]:translate-y-8"
                >
                  <div className="marco-grad rounded-[28px] transition-transform duration-300 group-hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                    <div className="overflow-hidden rounded-[26.5px] bg-tarjeta">
                      <ImagenProducto
                        src={a.foto}
                        alt={a.texto}
                        categoria={a.cat}
                        decorativa
                        glifo={96}
                        sizes="(min-width: 768px) 17vw, 50vw"
                        className="h-[150px] w-full"
                      />
                      <div className="px-4 pb-4 pt-3">
                        <span className="text-[12px] font-bold tracking-[0.14em] text-beige">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="block font-display text-[22px] font-semibold leading-tight">{a.texto}</span>
                        <span className="mt-1 flex items-center justify-between text-[14px] text-suave">
                          {a.n} {a.n === 1 ? "producto" : "productos"}
                          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                            →
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </nav>
          </div>
        </section>

        {/* Los modelos más armados */}
        {FILAS.map((f) => (
          <section
            key={f.id}
            aria-labelledby={`fila-${f.id}`}
            className={`cat-${f.id} mx-auto max-w-[1320px] px-5 pt-16 md:px-8`}
          >
            <div className="flex items-end justify-between gap-4 pb-4">
              <h2 id={`fila-${f.id}`} className="font-display text-[30px] font-semibold leading-none tracking-[-0.02em] md:text-[40px]">
                {f.etiqueta}
              </h2>
              <Link href={`/catalogo?cat=${f.id}`} className="inline-flex min-h-11 items-center text-[15px] font-semibold text-vino-claro">
                Ver los {f.total}
                <span aria-hidden="true">&nbsp;→</span>
              </Link>
            </div>
            <div aria-hidden="true" className="mb-5 h-[3px] rounded-full bg-[linear-gradient(90deg,#f0b45c,#b8651f_40%,transparent)]" />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
              {f.productos.map((p, i) => (
                <TarjetaProducto key={p.slug} producto={p} indice={i} />
              ))}
            </div>
          </section>
        ))}

        {/* Cómo pedir */}
        <section id="como-comprar" aria-labelledby="como" className="cuero mt-24 scroll-mt-16 overflow-hidden">
          <div className="mx-auto grid max-w-[1320px] items-center gap-14 px-5 py-20 md:grid-cols-2 md:gap-16 md:px-8 md:py-28">
            <div>
              <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-oro">Cómo pedir</p>
              <h2 id="como" className="mt-3 font-display text-[40px] font-semibold leading-[1] tracking-[-0.02em] md:text-[64px]">
                Tres pasos y <span className="texto-oro">listo.</span>
              </h2>
              <ol role="list" className="mt-10 flex flex-col gap-7">
                {PASOS.map((p) => (
                  <li key={p.n} className="flex gap-5">
                    <span className="numeral w-12 flex-none text-[64px] md:text-[76px]" aria-hidden="true">
                      {p.n}
                    </span>
                    <div className="border-t border-claro/20 pt-3">
                      <p className="font-display text-[24px] font-semibold leading-tight">
                        <span className="sr-only">{p.n}. </span>
                        {p.titulo}
                      </p>
                      <p className="mt-1 max-w-[420px] text-[16px] leading-[1.55] text-claro/75">{p.texto}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link href="/armar" className="btn btn-oro cta mt-10 w-fit">
                Armar mi docena
              </Link>
            </div>
            <div className="marco-grad rounded-[36px]">
              <div className="escenario relative aspect-[4/5] overflow-hidden rounded-[34.5px] md:aspect-square">
                <Image
                  src="/fotos/taco9t752alpeso.jpeg"
                  alt="Taco negro de tacón alto con tapilla marrón"
                  fill
                  sizes="(min-width: 768px) 520px, 100vw"
                  className="object-contain p-10 mix-blend-multiply"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Cierre: invitación a escribir */}
        <section aria-labelledby="cierre" className="caramelo">
          <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-8 px-5 py-14 md:flex-row md:items-center md:px-8 md:py-16">
            <div>
              <h2 id="cierre" className="font-display text-[34px] font-semibold leading-[1.02] tracking-[-0.02em] md:text-[52px]">
                ¿Listo para tu docena?
              </h2>
              <p className="mt-3 max-w-[520px] text-[17px] leading-[1.5]">
                Escríbenos al {NEGOCIO.telefono} y te confirmamos precio y disponibilidad. {NEGOCIO.direccion}.
              </p>
            </div>
            {wa ? (
              <a href={wa} className="btn btn-vino cta flex-none">
                Escríbenos por WhatsApp
              </a>
            ) : null}
          </div>
        </section>
        <div className="h-[72px] md:hidden" aria-hidden="true" />
      </main>
      <Pie />
      <NavInferior />
    </>
  );
}
