# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Consorcio Majoer S.A.C. (El Porvenir, Trujillo) vende insumos para calzado por docena (1 docena = 12 pares). Dos públicos:

- **Clientes** (zapateros, talleres): miran el catálogo desde el celular y piden por WhatsApp.
- **El equipo del negocio**: la dueña, Erika Agreda Angulo, y alguien del taller. Usan el panel con una clave compartida, sobre todo desde el celular, pocas veces al día y con prisa. Uno atiende clientes y otro mantiene el catálogo.

El desarrollador es Sebastián Yengle.

## Product Purpose

Catálogo y pedido por WhatsApp de insumos de calzado. El sitio muestra 209 productos (tacos, falsas, plataformas, huellas, microporoso, cartones, pegamentos, bolsas, accesorios, acabados) y arma docenas. La venta en línea existe solo como interruptor apagado (`NEXT_PUBLIC_VENTA_EN_LINEA`); hoy se vende por WhatsApp, sin pagos en el sitio.

El panel existe para que el equipo mantenga el catálogo sin tocar código: fotos, agotados, marcas y gamas.

## Operating Context

- WhatsApp del negocio: 924 303 858. Dirección: Calle Sánchez Carrión 861 A, El Porvenir, Trujillo.
- Reglas del negocio: tacos por base 4/6/8; falsas y plataformas en tallas 5–9 por pares; huellas por docena y marca.
- Hoy el panel tiene dos secciones (Productos, y Marcas y gamas). De los 209 productos, 166 no tienen foto.
- Entrada al panel: enlace "Acceso del equipo" en el pie del sitio; clave compartida, sesión de 8 horas.

## Capabilities and Constraints

- Stack: Next.js 16 (App Router), React 19, Tailwind v4, Supabase para datos y fotos, Vercel para publicar.
- El catálogo vive en código (`src/data/muestras.ts`); los ajustes por producto (marca, gama, stock, foto, agotado) están en la tabla `producto_ajustes`.
- Hoy no se mide nada: no hay conteo de consultas por WhatsApp.
- Pendiente de decidir: mover el catálogo a la base de datos, usuario propio por persona.

## Brand Commitments

- Nombre: Consorcio Majoer. Paleta del taller (cuero y papel, con detalles caramelo, oro y verde botella). Formal y llamativo.
- El usuario pidió: degradados y combinaciones de color, nada de colores planos enteros ni rectángulos simples; sin etiquetas decorativas pequeñas tipo píldora; sin texto centrado; nada infantil.

## Evidence on Hand

- Datos reales del panel: total de productos, con foto, agotados, por categoría.
- No hay testimonios, métricas de ventas, precios ni reseñas; no se deben inventar.
- Aún no se mide ninguna consulta por WhatsApp.

## Product Principles

- Pensado para el celular y para quien tiene prisa: lo pendiente se ve de un vistazo y cada dato lleva a la acción.
- Solo datos reales; si algo no se mide todavía, se dice y no se simula.
- La dueña no programa: todo cambio del negocio debe poder hacerse desde el panel.
- Sencillo de explicar: cada sección tiene un trabajo claro.

## Accessibility & Inclusion

- Contraste suficiente y objetivos táctiles de al menos 44 px; uso en español.
