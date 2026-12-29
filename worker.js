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
    return env.ASSETS.fetch(request);
  }
};
