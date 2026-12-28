import { SOPORTE } from "@/lib/config";

const TEMAS: readonly { titulo: string; pasos?: string[]; texto: string[] }[] = [
  {
    titulo: "Subir o cambiar la foto de un producto",
    pasos: [
      "Entra a Productos y busca el producto por su nombre, o elige su categoría.",
      "Toca «Subir foto». Si ya tiene una, el botón dice «Cambiar foto».",
      "Elige la foto de la galería o tómala con la cámara.",
      "Espera el aviso verde «Foto guardada.».",
    ],
    texto: [
      "No hace falta achicar ni editar la foto: el panel la reduce solo. Puede tardar hasta 20 segundos en verse en el catálogo.",
    ],
  },
  {
    titulo: "Quitar una foto",
    texto: [
      "El botón «Quitar foto» aparece en los productos con una foto subida desde el panel. Si el producto traía una foto original del catálogo, vuelve a esa; si no, queda sin foto.",
    ],
  },
  {
    titulo: "Marcar un producto como agotado",
    pasos: ["En Productos, busca el producto.", "Activa el interruptor «Agotado»."],
    texto: [
      "Los clientes lo ven marcado como agotado en el catálogo. Cuando vuelva a haber, apaga el interruptor.",
    ],
  },
  {
    titulo: "Ver qué falta por hacer",
    texto: [
      "Inicio te dice la siguiente tarea y tiene un botón que te lleva directo a esos productos. También puedes tocar una categoría del avance de fotos.",
      "Dentro de Productos, los filtros «Sin foto» y «Agotados» muestran solo esos productos.",
    ],
  },
  {
    titulo: "Marcas y gamas",
    pasos: [
      "Para crear una nueva, entra a Productos, toca «Marcas y gamas», escribe el nombre y toca «Agregar».",
      "Para asignarla a un producto, abre «Marca y gama» en la tarjeta del producto, elígela y guarda.",
    ],
    texto: ["Aparecerá el aviso «Guardado.» cuando el cambio se haya hecho."],
  },
  {
    titulo: "Ver cuántos tocan el botón de WhatsApp",
    pasos: ["Entra a Consultas.", "Mira el resumen de hoy, el día por día y los productos que más consultan."],
    texto: [
      "Cuenta los toques a los botones de WhatsApp del sitio. No sabe quién fue ni si llegó a escribirte, así que no es lo mismo que los mensajes que recibes. Sirve para ver qué productos despiertan más interés.",
    ],
  },
  {
    titulo: "Cambiar el WhatsApp, la dirección o el horario",
    pasos: [
      "Entra a Negocio.",
      "Cambia lo que necesites: el número de WhatsApp, la dirección, el mensaje o el horario.",
      "Toca «Guardar cambios» y espera el aviso «Guardado.».",
    ],
    texto: [
      "El cambio se ve en todo el sitio: botones de WhatsApp, pie, mapa y Términos. Con «Probar el botón de WhatsApp» compruebas que el número y el mensaje quedaron bien.",
    ],
  },
  {
    titulo: "Agregar un producto nuevo",
    pasos: [
      "Entra a Productos y toca «Agregar producto».",
      "Elige la categoría y escribe el nombre o modelo. En los tacos puedes poner la medida.",
      "Toca «Agregar al catálogo». El producto aparece en la lista, listo para subirle su foto.",
    ],
    texto: [
      "No lleva precio: los clientes lo cotizan por WhatsApp. Los tacos, falsas, plataformas y huellas se arman por docena; lo demás se vende por la unidad que elijas.",
    ],
  },
  {
    titulo: "Cambiar el nombre u ocultar un producto",
    pasos: [
      "En Productos, busca el producto y abre «Nombre, detalle y visibilidad».",
      "Cambia lo que necesites. Para quitarlo del sitio sin borrarlo, desmarca «Mostrar este producto en el sitio».",
      "Toca «Guardar». Con el filtro «Ocultos» ves los que no se muestran y puedes volver a activarlos.",
    ],
    texto: [],
  },
  {
    titulo: "Descargar el catálogo en PDF",
    pasos: [
      "Entra a Productos y toca «Descargar catálogo en PDF».",
      "Espera a que termine de cargar las fotos. El archivo queda en Descargas.",
      "Ábrelo para mostrarlo, o envíalo por WhatsApp como documento.",
    ],
    texto: [
      "Sale con los productos visibles, las fotos y los agotados de ese momento. Si cambias algo, descárgalo otra vez. No lleva precios.",
    ],
  },
  {
    titulo: "Pedir un código en mi teléfono al entrar",
    pasos: [
      "Instala Google Authenticator en tu teléfono.",
      "Entra a Seguridad, escribe tu clave y toca «Activar el código».",
      "Agrega la cuenta en la app y escribe el código de 6 dígitos que te muestre.",
      "Anota en un papel los códigos de respaldo.",
    ],
    texto: ["Guarda la dirección del panel en los favoritos: ya no hay enlace en la página pública."],
  },
  {
    titulo: "Ver quién entró y qué se cambió",
    pasos: ["Entra a Seguridad.", "Baja hasta «Actividad reciente»."],
    texto: ["Si aparece algo que no hiciste, cambia tu clave en la misma pantalla."],
  },
  {
    titulo: "Cambiar mi clave de acceso",
    pasos: [
      "Entra a Seguridad.",
      "Escribe tu clave actual y, dos veces, la clave nueva que prefieras.",
      "Toca «Cambiar mi clave» y espera el aviso «Listo».",
    ],
    texto: [
      "Puede ser una frase fácil de recordar. Desde ese momento solo entra quien conozca tu clave nueva. Si la olvidas, no se puede ver: escríbele a Sebastián Yengle y te devuelve el acceso.",
    ],
  },
  {
    titulo: "Si algo no funciona",
    texto: [
      "Si dice «No pudimos cargar», revisa tu internet y vuelve a intentarlo.",
      "Si el panel te pide la clave otra vez, es normal: la sesión dura 8 horas.",
      "Si dice «Demasiados intentos», se escribió mal la clave varias veces. Espera 15 minutos antes de volver a probar.",
      "Si sigue sin funcionar, avisa a Sebastián Yengle, que armó el sistema, y dile qué producto era y qué mensaje salió.",
    ],
  },
];

/** Guía corta para quien usa el panel: los pasos reales, con los mismos nombres de botón que se ven en pantalla. */
export function PanelAyuda() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-4xl md:text-5xl">Ayuda</h1>
        <p className="mt-1 text-sm text-suave">Pasos cortos para lo que más se hace en el panel.</p>
      </div>
      <div className="rounded-[22px] bg-[linear-gradient(135deg,#2a1a11,#5a3a26)] p-5 text-claro">
        <h2 className="font-display text-2xl leading-snug">¿Necesitas ayuda con el sistema?</h2>
        <p className="mt-1 text-[15px] text-claro/85">
          Escríbele o llámale a {SOPORTE.nombre}, quien armó y cuida este sistema.
        </p>
        <p className="mt-2 text-lg font-bold">{SOPORTE.telefonoTexto}</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <a
            href={`https://wa.me/51${SOPORTE.telefono}?text=${encodeURIComponent("Hola Sebastián, necesito ayuda con el panel.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-oro"
          >
            Escribir por WhatsApp
            <span className="sr-only"> a {SOPORTE.nombre}</span>
          </a>
          <a
            href={`tel:+51${SOPORTE.telefono}`}
            className="btn border border-claro/40 text-claro hover:bg-claro/10"
          >
            Llamar
            <span className="sr-only"> a {SOPORTE.nombre}</span>
          </a>
        </div>
      </div>
      <ul role="list" className="flex flex-col border-y border-linea">
        {TEMAS.map((t) => (
          <li key={t.titulo} className="border-b border-linea last:border-b-0">
            <details className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-1 text-[17px] font-semibold group-open:text-vino [&::-webkit-details-marker]:hidden">
                {t.titulo}
                <span
                  aria-hidden="true"
                  className="text-[22px] leading-none text-suave transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <div className="flex max-w-[62ch] flex-col gap-3 px-1 pb-5 text-[16px] leading-[1.5]">
                {t.pasos && (
                  <ol className="flex list-decimal flex-col gap-2 pl-5 marker:font-bold marker:text-vino">
                    {t.pasos.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ol>
                )}
                {t.texto.map((x) => (
                  <p key={x} className="text-suave">
                    {x}
                  </p>
                ))}
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}
