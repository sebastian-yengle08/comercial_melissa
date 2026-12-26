"use client";

import Link from "next/link";
import { useState } from "react";

type Capa = {
  id: string;
  n: number;
  nombre: string;
  vende: string;
  descripcion: string;
  cta: string;
  href: string;
};

const CAPAS: readonly Capa[] = [
  {
    id: "falsa",
    n: 1,
    nombre: "Falsa",
    vende: "Tallas 5 a 9 · docena",
    descripcion:
      "La base interior del zapato. Se vende por docena (12 pares) en tallas 5 a 9. La serie normal lleva 2 pares de talla 5, 2 de talla 6, 4 de talla 7, 2 de talla 8 y 2 de talla 9.",
    cta: "Ver falsas",
    href: "/catalogo?cat=falsas",
  },
  {
    id: "microporoso",
    n: 2,
    nombre: "Microporoso",
    vende: "Plancha · espesores",
    descripcion: "Plancha liviana para suelas y rellenos. Varios espesores y colores, por plancha.",
    cta: "Ver microporoso",
    href: "/catalogo?cat=microporoso",
  },
  {
    id: "carton",
    n: 3,
    nombre: "Cartón",
    vende: "Plancha · espesores",
    descripcion: "Cartón para contrafuertes y rellenos. Se vende por plancha.",
    cta: "Ver cartones",
    href: "/catalogo?cat=cartones",
  },
  {
    id: "taco",
    n: 4,
    nombre: "Taco",
    vende: "Docena por base",
    descripcion:
      "Taco por modelo y medida. Las bases habituales son 4, 6 y 8. La serie normal lleva 2 pares de base 4, 6 de base 6 y 4 de base 8, con tapilla camel o negra.",
    cta: "Ver tacos",
    href: "/catalogo?cat=tacos",
  },
  {
    id: "pegamento",
    n: 5,
    nombre: "Calzapeg",
    vende: "Pegamento · unidad",
    descripcion: "Pegamento para armar el calzado. Por unidad o por galón.",
    cta: "Ver pegamentos",
    href: "/catalogo?cat=pegamentos",
  },
];

/**
 * Borde inferior de la plantilla: del talón (alto) al antepié (apoyado en el suelo, y = 328).
 * Cada capa es una banda entre dos copias de esta curva desplazadas hacia arriba.
 */
function banda(abajo: number, arriba: number): string {
  const a = -abajo;
  const b = -arriba;
  return (
    `M100 ${200 + a} C250 ${225 + a} 340 ${328 + a} 470 ${328 + a} C530 ${328 + a} 575 ${324 + a} 592 ${306 + a} ` +
    `L592 ${306 + b} C575 ${324 + b} 530 ${328 + b} 470 ${328 + b} C340 ${328 + b} 250 ${225 + b} 100 ${200 + b} Z`
  );
}

/** Capas apiladas de abajo hacia arriba, con un respiro entre ellas para que se lea cada una. */
const BANDAS = {
  carton: banda(0, 11),
  microporoso: banda(14, 30),
  falsa: banda(33, 43),
} as const;

const TACO_D = "M100 200 L152 212 C150 252 146 292 142 328 L116 328 C112 296 104 244 100 200 Z";

/** Dónde nace cada guía: [x, y] sobre la pieza, y el [x, y] de su número. */
const GUIAS: Record<string, { de: [number, number]; a: [number, number] }> = {
  falsa: { de: [500, 289], a: [650, 120] },
  microporoso: { de: [520, 303], a: [650, 190] },
  carton: { de: [540, 318], a: [650, 260] },
  taco: { de: [118, 290], a: [50, 300] },
  pegamento: { de: [112, 207], a: [50, 150] },
};

export function ZapatoEnCapas() {
  const [actual, setActual] = useState("taco");
  const sel = CAPAS.find((c) => c.id === actual) ?? CAPAS[0];

  return (
    <div className="flex flex-col gap-5">
      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-10">
        <svg viewBox="0 90 700 260" aria-hidden="true" className="w-full overflow-visible">
          <defs>
            <linearGradient id="oro-capa" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: "var(--color-oro)" }} />
              <stop offset="1" style={{ stopColor: "var(--color-beige)" }} />
            </linearGradient>
          </defs>

          {/* suelo */}
          <line x1="40" y1="330" x2="660" y2="330" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />

          {/* guías y números */}
          {CAPAS.map((c) => {
            const g = GUIAS[c.id];
            const on = c.id === actual;
            return (
              <g key={`guia-${c.id}`} style={{ opacity: on ? 1 : 0.55, transition: "opacity 200ms ease" }}>
                <polyline
                  points={`${g.de[0]},${g.de[1]} ${(g.de[0] + g.a[0]) / 2},${g.a[1]} ${g.a[0]},${g.a[1]}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
                <circle cx={g.de[0]} cy={g.de[1]} r="3.5" fill="currentColor" />
                <circle
                  cx={g.a[0]}
                  cy={g.a[1]}
                  r="15"
                  fill={on ? "url(#oro-capa)" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <text
                  x={g.a[0]}
                  y={g.a[1] + 5}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="700"
                  fill="currentColor"
                  className="font-sans"
                >
                  {c.n}
                </text>
              </g>
            );
          })}

          {/* capas de la plantilla */}
          {(Object.keys(BANDAS) as (keyof typeof BANDAS)[]).map((id) => {
            const on = id === actual;
            return (
              <g
                key={id}
                className="dibujo-capa cursor-pointer"
                onClick={() => setActual(id)}
                style={{ transform: on ? "translateY(-9px)" : "none", transition: "transform 260ms var(--ease-out)" }}
              >
                <path d={BANDAS[id]} fill="url(#oro-capa)" style={{ opacity: on ? 1 : 0, transition: "opacity 200ms ease" }} />
                <path
                  d={BANDAS[id]}
                  fill="currentColor"
                  fillOpacity={on ? 0 : 0.07}
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

          {/* taco y su pegamento */}
          <g
            className="dibujo-capa cursor-pointer"
            onClick={() => setActual("taco")}
            style={{ transform: actual === "taco" ? "translateY(7px)" : "none", transition: "transform 260ms var(--ease-out)" }}
          >
            <path d={TACO_D} fill="url(#oro-capa)" style={{ opacity: actual === "taco" ? 1 : 0, transition: "opacity 200ms ease" }} />
            <path
              d={TACO_D}
              fill="currentColor"
              fillOpacity={actual === "taco" ? 0 : 0.07}
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <rect x="116" y="322" width="26" height="6" rx="1.5" style={{ fill: "var(--color-beige)" }} />
          </g>
          <path
            d="M102 203 L151 213"
            fill="none"
            strokeWidth={actual === "pegamento" ? 4 : 2}
            strokeDasharray="1 6"
            strokeLinecap="round"
            className="cursor-pointer"
            onClick={() => setActual("pegamento")}
            style={{ stroke: "var(--color-beige)", transition: "stroke-width 200ms ease" }}
          />
        </svg>

        <div role="group" aria-label="Capas del zapato" className="flex flex-col">
          {CAPAS.map((c) => {
            const on = c.id === actual;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => setActual(c.id)}
                className={`flex min-h-14 items-center gap-4 border-b border-linea px-1 py-2 text-left transition-[color,transform] duration-150 active:scale-[0.99] ${
                  on ? "text-tinta" : "text-suave hover:text-tinta"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`grid size-8 flex-none place-items-center rounded-full border text-[15px] font-bold transition-colors duration-200 ${
                    on ? "border-transparent bg-gradient-to-br from-oro to-beige text-tinta" : "border-current"
                  }`}
                >
                  {c.n}
                </span>
                <span>
                  <span className="block font-display text-[22px] leading-none">{c.nombre}</span>
                  <span className="mt-0.5 block text-[14px]">{c.vende}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[22px] border border-linea bg-tarjeta p-4 md:px-5">
        <div aria-live="polite" aria-atomic="true" className="min-w-0 flex-1 basis-72">
          <p className="font-display text-[26px] leading-none">{sel.nombre}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-suave">{sel.descripcion}</p>
        </div>
        <Link href={sel.href} className="btn btn-vino">
          {sel.cta}
        </Link>
      </div>
    </div>
  );
}
