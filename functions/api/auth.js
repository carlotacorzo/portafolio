/* ============================================================
   EL PORTERO, PASO 1 DE 2: MANDAR A GITHUB

   Para que entiendas que hace esto sin leer el codigo:

   Tu panel (/admin) no puede hablar con GitHub por su cuenta.
   GitHub exige una contrasena secreta para dejar entrar, y una
   pagina web no puede guardar secretos: cualquiera que abra el
   inspector del navegador los ve.

   Por eso hace falta un intermediario que viva en el servidor.
   Son dos direcciones:

     /api/auth       esta. Te manda a GitHub a dar permiso.
     /api/callback   la otra. Recibe la respuesta y le pasa la
                     llave al panel.

   En Netlify este intermediario te lo ponian gratis y por eso
   nunca lo viste. En Cloudflare lo ponemos nosotros, aqui.

   TU NO TIENES QUE TOCAR ESTE ARCHIVO NUNCA. Lo unico que
   pones tu son las dos variables de Cloudflare, y eso se hace
   desde su pagina, no desde aqui.
   ============================================================ */

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);

  /* GITHUB_CLIENT_ID lo pones en Cloudflare, en Settings y
     despues Variables and Secrets. Si falta, mejor decirlo
     claro que mandar a la gente a una pantalla rota. */
  const clienteId = env.GITHUB_CLIENT_ID;
  if (!clienteId) {
    return new Response(
      'Falta GITHUB_CLIENT_ID en las variables de Cloudflare.',
      { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
    );
  }

  /* El "state" es un numero al azar que se guarda en una galleta
     y se vuelve a comprobar cuando GitHub responde. Sirve para
     una cosa: que nadie pueda armar un enlace que te haga dar
     permiso sin querer. Si el numero que vuelve no es el que se
     mando, no era tu sesion y se corta. */
  const alAzar = crypto.randomUUID();

  const destino = new URL('https://github.com/login/oauth/authorize');
  destino.searchParams.set('client_id', clienteId);
  destino.searchParams.set('redirect_uri', url.origin + '/api/callback');
  /* `repo` porque el panel escribe en tu repositorio. Es el
     permiso minimo que le sirve: sin esto no puede guardar. */
  destino.searchParams.set('scope', 'repo,user');
  destino.searchParams.set('state', alAzar);

  return new Response(null, {
    status: 302,
    headers: {
      'Location': destino.toString(),
      /* HttpOnly: ningun JavaScript de ninguna pagina puede leer
         esta galleta, solo el servidor. Secure: solo viaja por
         https. 600 segundos: diez minutos para dar permiso, y
         despues caduca sola. */
      'Set-Cookie': `estado_oauth=${alAzar}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`,
      'Cache-Control': 'no-store'
    }
  });
}
