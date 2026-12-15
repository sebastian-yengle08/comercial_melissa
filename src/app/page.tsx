import Image from "next/image";
import Link from "next/link";
import { Cabecera } from "@/components/Cabecera";
import { ImagenProducto } from "@/components/ImagenProducto";
import { NavInferior } from "@/components/NavInferior";
import { Pie } from "@/components/Pie";
import { CATEGORIAS, PRODUCTOS } from "@/data/muestras";
import { TarjetaProducto } from "@/components/TarjetaProducto";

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

/** Datos reales del negocio, en la fila de pruebas al pie de la apertura. */
const PRUEBAS = [
  `${PRODUCTOS.length} productos`,
  "12 pares por docena",
  "Yape o transferencia",
  "Recojo en tienda o delivery",
  "El Porvenir, Trujillo",
] as const;

/** Tira de tres beneficios del capítulo del catálogo. */
const BENEFICIOS = [
  { icono: "docena", titulo: "12 pares por docena", texto: "Arma la serie o par por par." },
  { icono: "pago", titulo: "Yape o transferencia", texto: "Te avisamos cuando esté listo." },
  { icono: "tienda", titulo: "Tienda o delivery", texto: "Sánchez Carrión 861 A, El Porvenir." },
] as const;

const PASOS = [
  { n: "1", titulo: "Elige", texto: "Modelo y medida a la vista. El precio te lo confirmamos antes de pagar." },
  { n: "2", titulo: "Arma tu docena", texto: "Serie normal con un toque, o par por par." },
  { n: "3", titulo: "Paga y recibe", texto: "Yape o transferencia. Recoge en tienda o pide delivery." },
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

/** Introducción de un capítulo: etiqueta, titular, apoyo y una acción. Columna central de 450 px. */
function Intro({
  etiqueta,
  id,
  titulo,
  apoyo,
  accion,
}: {
  etiqueta: string;
  id: string;
  titulo: string;
  apoyo: string;
  accion: { href: string; texto: string };
}) {
  return (
    <div className="flex max-w-[450px] flex-col items-start text-left">
      <p className="text-[16px] font-medium leading-normal text-suave">{etiqueta}</p>
      <h2 id={id} className="mt-2 text-[36px] leading-[1.1] md:text-[44px]">
        {titulo}
      </h2>
      <p className="mt-4 text-[16px] leading-normal text-[#313131]">{apoyo}</p>
      <Link href={accion.href} className="btn btn-vino mt-5">
        {accion.texto}
      </Link>
    </div>
  );
}

export default function Inicio() {
  return (
    <>
      <Cabecera />
      <main id="contenido">
        {/* Apertura: una sola escena a pantalla completa. El título cruza el motivo en mezcla de diferencia. */}
        <section className="relative isolate flex min-h-[calc(100svh-56px)] flex-col justify-end overflow-hidden bg-black">
          <Image
            src="/hero-banco.jpg"
            alt="Banco de taller de calzado con luz cálida: horma de madera, cinta métrica, tacos y plataformas, plantillas de corcho y retazos de cuero."
            fill
            priority
            sizes="100vw"
            className="object-cover object-[68%_50%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgb(0_0_0/0.72),rgb(0_0_0/0.25)_55%,transparent),linear-gradient(to_top,rgb(0_0_0/0.65),transparent_55%)]"
          />
          <div className="relative mx-auto w-full max-w-[1496px] px-5 pb-6 md:px-8 md:pb-8">
            <h1 className="titulo-cine max-w-[640px] text-left text-[32px] font-[450] leading-[1.08] tracking-[-0.02em] md:text-[56px]">
              Insumos para calzado, por docena.
            </h1>
            <p className="mt-4 max-w-[480px] text-left text-[16px] leading-normal text-white/85">
              Somos Consorcio Majoer. Recoge en tienda, en El Porvenir, o pide delivery.
            </p>
            <ul
              role="list"
              className="mt-8 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-white/30 pt-4 text-left text-[14px] font-medium leading-[1.4] text-white md:flex md:justify-between"
            >
              {PRUEBAS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Capítulo: catálogo */}
        <section aria-labelledby="por-producto" className="mx-auto max-w-[1496px] px-5 pt-16 md:px-8">
          <Intro
            etiqueta="Catálogo"
            id="por-producto"
            titulo="Elige por producto"
            apoyo="Tacos, falsas, plataformas, huellas, microporoso, cartón y pegamento. El precio te lo confirmamos antes de pagar."
            accion={{ href: "/catalogo", texto: "Ver catálogo" }}
          />
          <ul role="list" className="mt-14 grid gap-6 md:grid-cols-3 md:gap-5">
            {BENEFICIOS.map((b) => (
              <li key={b.titulo} className="max-w-[327px] border-t border-black/15 pt-4 text-left">
                <p className="flex items-center gap-2 text-[16px] font-medium leading-normal">
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="size-5 flex-none fill-none stroke-current"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {ICONO[b.icono]}
                  </svg>
                  {b.titulo}
                </p>
                <p className="mt-0.5 text-[16px] leading-normal text-suave">{b.texto}</p>
              </li>
            ))}
          </ul>
          <nav
            aria-label="Ir a un producto"
            className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5"
          >
            {ATAJOS.map((a) => (
              <Link
                key={a.cat}
                href={`/catalogo?cat=${a.cat}`}
                className={`cat-${a.cat} tarjeta-enlace overflow-hidden rounded-2xl bg-white`}
              >
                <ImagenProducto
                  src={a.foto}
                  alt={a.texto}
                  categoria={a.cat}
                  decorativa
                  glifo={104}
                  sizes="(min-width: 768px) 17vw, 50vw"
                  className="h-[140px] w-full"
                />
                <div className="flex items-center justify-between px-3.5 py-3">
                  <span>
                    <span className="block text-[16px] font-medium leading-tight">{a.texto}</span>
                    <span className="mt-0.5 block text-[14px] leading-[1.4] text-suave">{a.n} productos</span>
                  </span>
                  <span aria-hidden="true">→</span>
                </div>
              </Link>
            ))}
          </nav>
        </section>

        {/* Los modelos más armados, sin cajas: título, enlace y cuatro piezas */}
        {FILAS.map((f) => (
          <section
            key={f.id}
            aria-labelledby={`fila-${f.id}`}
            className={`cat-${f.id} mx-auto max-w-[1496px] px-5 pt-16 md:px-8`}
          >
            <div className="flex items-baseline justify-between gap-4 pb-3">
              <h2 id={`fila-${f.id}`} className="text-[22px] font-medium leading-[1.2]">
                {f.etiqueta}
              </h2>
              <Link href={`/catalogo?cat=${f.id}`} className="inline-flex min-h-11 items-center text-[14px] font-medium">
                Ver los {f.total}
                <span aria-hidden="true">&nbsp;→</span>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
              {f.productos.map((p, i) => (
                <TarjetaProducto key={p.slug} producto={p} indice={i} />
              ))}
            </div>
          </section>
        ))}

        {/* Capítulo: armar la docena */}
        <section id="como-comprar" aria-labelledby="como" className="mx-auto max-w-[1496px] scroll-mt-16 px-5 pt-24 md:px-8">
          <Intro
            etiqueta="Armar docena"
            id="como"
            titulo="Tres pasos y listo."
            apoyo="Una docena son 12 pares. Arma la serie normal con un toque, o elige par por par."
            accion={{ href: "/armar", texto: "Armar mi docena" }}
          />
          <ol role="list" className="mt-14 grid gap-6 md:grid-cols-3 md:gap-5">
            {PASOS.map((p) => (
              <li key={p.n} className="max-w-[327px] border-t border-black/15 pt-4 text-left">
                <p className="text-[16px] font-medium leading-normal">
                  {p.n}. {p.titulo}
                </p>
                <p className="mt-0.5 text-[16px] leading-normal text-suave">{p.texto}</p>
              </li>
            ))}
          </ol>
          <div className="marco-pastel relative mt-14 aspect-[4/3] w-full overflow-hidden rounded-2xl md:aspect-[16/8]">
            <Image
              src="/fotos/taco9t752alpeso.jpeg"
              alt="Taco negro de tacón alto con tapilla marrón"
              fill
              sizes="(min-width: 768px) 83vw, 100vw"
              className="object-contain p-8 mix-blend-multiply"
            />
          </div>
        </section>
        <div className="h-[120px]" aria-hidden="true" />
      </main>
      <Pie />
      <NavInferior />
    </>
  );
}
