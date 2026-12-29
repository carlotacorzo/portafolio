/* ============================================================
   LA PUERTA DE ENTRADA DEL SITIO EN CLOUDFLARE

   Para que entiendas qué hace esto sin leer el código:

   Cloudflare recibe cada visita a tu sitio y mira esto primero.
   Son tres casos y nada más:

     /api/auth       te manda a GitHub a dar permiso
     /api/callback   recibe la respuesta y le pasa la llave al panel
     cualquier otra  devuelve el archivo que pidieron (tu portada,
                     una imagen, lo que sea)

   TÚ NO TIENES QUE TOCAR ESTE ARCHIVO NUNCA.

   ------------------------------------------------------------
   ⚠️ POR QUÉ EXISTE ESTE ARCHIVO Y NO SOLO LA CARPETA functions/

   Los dos porteros estaban escritos como «Pages Functions»: una
   carpeta donde cada archivo se vuelve una dirección solo. Eso
   es cosa de Cloudflare Pages.

   Cloudflare ya no deja crear proyectos de Pages desde su panel
   (comprobado el 28/12), así que el sitio vive como Worker. Y un
   Worker no entiende esa carpeta: necesita un archivo de entrada
   como este que diga a mano qué dirección va a dónde.

   Lo bueno: la lógica de los porteros NO se tocó. Siguen siendo
   los mismos dos archivos, con el mismo saludo de ida y vuelta
   que Decap necesita. Esto solo los llama.
   ============================================================ */

import { onRequestGet as portero1 } from './functions/api/auth.js';
import { onRequestGet as portero2 } from './functions/api/callback.js';

/* ------------------------------------------------------------
   LA FICHA DE UN TEXTO O DE UN PROYECTO

   Añadido el 29/12/2026, y es la razón de que el Worker
   exista de verdad.

   El problema: en tu sitio, los artículos y los proyectos NO
   están escritos en el HTML. Los pinta el navegador al cargar,
   leyendo los JSON de datos/. Eso está bien para quien entra a
   mirar, pero las etiquetas de compartir las leen robots
   (Google, LinkedIn, WhatsApp) que NO ejecutan JavaScript.

   O sea: escribías un artículo largo, lo compartías en
   LinkedIn, y el recuadro mostraba "Writing — Carlota Corzo"
   y la imagen genérica del sitio. El título que escribiste no
   aparecía en ningún lado, y Google tampoco lo veía.

   Lo que hace esto: cuando alguien (o un robot) pide
   /texto?t=doomscrolling, el Worker abre datos/writing.json,
   busca esa entrada y le mete su título, su resumen y su foto
   a las etiquetas ANTES de entregar la página.

   El navegador sigue pintando lo mismo que antes. Esto es
   solo para los que no miran.
   ------------------------------------------------------------ */
const FICHAS = {
  '/texto':    { datos: 'datos/writing.json',   lista: 'entradas',  clave: 't', resumen: 'bajada',      imagen: 'imagen'  },
  '/proyecto': { datos: 'datos/proyectos.json', lista: 'proyectos', clave: 'p', resumen: 'descripcion', imagen: 'portada' }
};

/* Solo valen los formatos que un recuadro de compartir sabe
   pintar. Un .mp4 o un .webm aquí deja el recuadro vacío. */
function imagenDe(ruta) {
  if (!ruta) return '';
  if (!/\.(jpe?g|png|webp|gif)$/i.test(ruta)) return '';
  return encodeURI(ruta.replace(/^\/+/, ''));
}

async function fichaDe(pedida, env) {
  /* Sirve igual con /texto y con /texto.html: las dos llegan. */
  const f = FICHAS[pedida.pathname.replace(/\.html$/, '')];
  if (!f) return null;

  const id = pedida.searchParams.get(f.clave);
  if (!id) return null;

  try {
    const r = await env.ASSETS.fetch(new URL('/' + f.datos, pedida.origin));
    if (!r.ok) return null;

    const json = await r.json();
    /* `visible` apagado = borrador. Un borrador no debe salir
       bonito al compartirlo: no debe salir. */
    const item = (json[f.lista] || []).find(x => x && x.id === id && x.visible);
    if (!item) return null;

    return {
      titulo:  item.titulo || '',
      resumen: item[f.resumen] || '',
      /* encodeURI por si alguna portada vuelve a tener tildes o eñe
         en el nombre del archivo. Las dos que las tenían se
         renombraron el 29/12, pero una imagen nueva puede llegar
         igual desde el panel, y sin esto la dirección que ve
         LinkedIn sale rota.

         ⚠️ Y solo si es una IMAGEN. La portada de Bad Bunny es un
         .mp4, y una etiqueta og:image apuntando a un vídeo no la
         pinta nadie: el recuadro sale sin nada, que es peor que
         la imagen genérica del sitio. Si la portada es vídeo,
         esto devuelve vacío y se queda la de siempre. */
      imagen:  imagenDe(item[f.imagen])
    };
  } catch {
    /* Si el JSON no se puede leer, la página sale con sus
       etiquetas de siempre. Nunca se cae por esto. */
    return null;
  }
}


/* ------------------------------------------------------------
   LA DIRECCIÓN SE CORRIGE SOLA

   En las páginas hay unas etiquetas que WhatsApp, LinkedIn y
   Google leen para saber de qué es el link: el título, la
   imagen que muestran y la dirección oficial de la página.
   Esas etiquetas tienen que llevar la dirección ENTERA, no
   valen las rutas cortas. O sea que el nombre del sitio está
   escrito a mano en nueve archivos.

   ⚠️ Y eso ya se rompió una vez. Hasta el 29/12 las nueve
   decían `carlotacorzo.netlify.app`, el hospedaje viejo, que
   sigue encendido pero con una copia vieja del sitio. O sea:
   compartías el link nuevo y las redes iban a buscar la imagen
   al sitio viejo. Peor todavía, el sitemap le decía a Google
   que tu sitio vivía allá.

   Se van a volver a romper el día que tengas dominio propio.
   Por eso esto: antes de entregar una página, se cambia el
   nombre del sitio por el que la persona está usando de
   verdad. Si mañana entras por carlotacorzo.com, las etiquetas
   dicen carlotacorzo.com sin que nadie toque nada.

   Solo toca el nombre del sitio, nunca la ruta ni el resto.
   ------------------------------------------------------------ */
const ETIQUETAS = [
  /* Estas dos dicen «esta página es ESTA dirección». Se arman
     con la dirección que la persona está pidiendo de verdad,
     la parte de la pregunta incluida (?proyecto=cachina).

     ⚠️ Eso arregla algo que estaba mal y no se veía: en
     proyecto.html la etiqueta decía siempre `/proyecto.html`,
     a secas. O sea que si compartías Cachina y alguien
     compartía MatchaRoom, para LinkedIn los dos links eran la
     misma página. Y como estas etiquetas las leen robots, que
     no ejecutan JavaScript, no había forma de arreglarlo desde
     la página: tenía que ser acá. */
  { el: 'meta[property="og:url"]',    attr: 'content', propia: true },
  { el: 'link[rel="canonical"]',      attr: 'href',    propia: true },

  /* Estas dos apuntan a un archivo (la imagen de compartir).
     Se les cambia solo el nombre del sitio y se les respeta la
     ruta, que es la del archivo y no la de la página. */
  { el: 'meta[property="og:image"]',  attr: 'content' },
  { el: 'meta[name="twitter:image"]', attr: 'content' }
];

function corrigeElSitio(respuesta, pedida, ficha) {
  const tipo = respuesta.headers.get('content-type') || '';
  if (!tipo.includes('text/html')) return respuesta;

  let r = new HTMLRewriter();

  /* ---------- LA FICHA, SI LA HAY ----------
     Solo en /texto?t=... y /proyecto?p=... Para el resto del
     sitio nada de esto se ejecuta y todo sigue igual. */
  if (ficha) {
    const nombre = ficha.titulo ? ficha.titulo + ' \u2014 Carlota Corzo' : null;
    const foto   = ficha.imagen ? pedida.origin + '/' + ficha.imagen : null;

    if (nombre) {
      /* setInnerContent cambia el texto de DENTRO de la
         etiqueta, no un atributo. Es lo que se lee en la
         pestaña del navegador y lo que Google pone como
         titular del resultado. */
      r = r.on('title', { element(e) { e.setInnerContent(nombre); } });
      for (const sel of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) {
        r = r.on(sel, { element(e) { e.setAttribute('content', nombre); } });
      }
    }

    if (ficha.resumen) {
      for (const sel of ['meta[name="description"]',
                         'meta[property="og:description"]',
                         'meta[name="twitter:description"]']) {
        r = r.on(sel, { element(e) { e.setAttribute('content', ficha.resumen); } });
      }
    }

    /* La foto del artículo manda sobre la imagen genérica del
       sitio. Si no pusiste foto, se queda la de siempre: por
       eso esto va dentro del if y no borra nada. */
    if (foto) {
      for (const sel of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
        r = r.on(sel, { element(e) { e.setAttribute('content', foto); } });
      }
    }
  }

  for (const { el, attr, propia } of ETIQUETAS) {
    r = r.on(el, {
      element(e) {
        if (propia) {
          e.setAttribute(attr, pedida.origin + pedida.pathname + pedida.search);
          return;
        }
        const valor = e.getAttribute(attr);
        if (!valor) return;
        try {
          /* Se reconstruye con el origen de ahora y la ruta que
             ya traía. Si lo que había no era una dirección
             válida, se deja como estaba. */
          const u = new URL(valor);
          e.setAttribute(attr, pedida.origin + u.pathname + u.search);
        } catch { /* no era una dirección; no se toca */ }
      }
    });
  }

  return r.transform(respuesta);
}

export default {
  async fetch(request, env) {
    /* Las barras repetidas se aplastan a una. Es una red de
       seguridad: si el panel alguna vez arma la direccion como
       //api/auth, igual entra en vez de caerse con un 404. */
    const ruta = new URL(request.url).pathname.replace(/\/{2,}/g, '/');

    if (ruta === '/api/auth')     return portero1({ request, env });
    if (ruta === '/api/callback') return portero2({ request, env });

    /* Todo lo demás es un archivo del sitio. Cloudflare ya lo
       busca solo antes de llegar hasta aquí; esto atiende lo que
       no encontró, y le deja responder con tu 404.html. */
    const archivo = await env.ASSETS.fetch(request);

    /* ⚠️ La red de seguridad. Ahora TODA visita pasa por aquí
       (lo pide run_worker_first en wrangler.jsonc), así que si
       el retoque de las etiquetas fallara por lo que sea, se
       caería el sitio entero por una etiqueta de compartir.
       Con esto, si algo sale mal se entrega la página tal cual
       y lo único que se pierde es la corrección. */
    try {
      const pedida = new URL(request.url);
      /* La ficha solo se busca en /texto y /proyecto; en
         cualquier otra dirección fichaDe devuelve null de
         inmediato, sin abrir ningún archivo. */
      return corrigeElSitio(archivo, pedida, await fichaDe(pedida, env));
    } catch {
      return archivo;
    }
  }
};
