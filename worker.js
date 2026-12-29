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

function corrigeElSitio(respuesta, pedida) {
  const tipo = respuesta.headers.get('content-type') || '';
  if (!tipo.includes('text/html')) return respuesta;

  let r = new HTMLRewriter();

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
      return corrigeElSitio(archivo, new URL(request.url));
    } catch {
      return archivo;
    }
  }
};
