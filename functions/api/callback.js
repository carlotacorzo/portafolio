/* ============================================================
   EL PORTERO, PASO 2 DE 2: RECIBIR Y ENTREGAR LA LLAVE

   GitHub devuelve aqui un codigo de un solo uso. Este archivo
   lo cambia por la llave de verdad (el "token") usando la
   contrasena secreta, que vive en Cloudflare y nunca sale al
   navegador, y despues se la pasa al panel.

   EL SALUDO QUE SE COME A TODO EL MUNDO

   No se puede mandar la llave y ya. Decap espera un saludo de
   ida y vuelta, en este orden exacto:

     1. esta ventana dice "authorizing:github" al panel
     2. el panel contesta
     3. recien ahi esta ventana manda la llave

   Si se manda la llave de una, el panel no la escucha: todavia
   no estaba oyendo. Se queda cargando para siempre y no da
   ningun error, que es lo peor que puede pasar, porque parece
   que fallo otra cosa.
   ============================================================ */

export async function onRequestGet({ request, env }) {
  const url      = new URL(request.url);
  const codigo   = url.searchParams.get('code');
  const estado   = url.searchParams.get('state');
  const galletas = request.headers.get('Cookie') || '';
  const guardado = /(?:^|;\s*)estado_oauth=([^;]+)/.exec(galletas)?.[1];

  if (!codigo) {
    return pagina({ error: 'GitHub no devolvio ningun codigo. Vuelve a entrar al panel.' });
  }

  /* La comprobacion del paso 1. Si no cuadra, no era tu sesion. */
  if (!estado || !guardado || estado !== guardado) {
    return pagina({ error: 'La sesion no coincide. Cierra esta ventana y vuelve a entrar al panel.' });
  }

  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return pagina({ error: 'Faltan las variables GITHUB_CLIENT_ID o GITHUB_CLIENT_SECRET en Cloudflare.' });
  }

  /* Aqui se cambia el codigo por la llave. Esta llamada sale
     del servidor de Cloudflare, no del navegador: por eso se
     puede mandar la contrasena secreta sin que nadie la vea. */
  let datos;
  try {
    const respuesta = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': 'portafolio-cms'
      },
      body: JSON.stringify({
        client_id:     env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code:          codigo,
        redirect_uri:  url.origin + '/api/callback'
      })
    });
    datos = await respuesta.json();
  } catch (e) {
    return pagina({ error: 'No se pudo hablar con GitHub. Intenta de nuevo en un minuto.' });
  }

  if (datos.error || !datos.access_token) {
    return pagina({ error: datos.error_description || 'GitHub no entrego la llave.' });
  }

  return pagina({ token: datos.access_token, origen: url.origin });
}


/* ------------------------------------------------------------
   La ventanita que hace el saludo.

   Se devuelve HTML y no JSON porque esto se abre en una ventana
   emergente que tiene que hablar con la que la abrio, y eso
   solo lo puede hacer JavaScript corriendo dentro de ella.

   La galleta del estado se borra aqui: ya cumplio y no tiene
   por que seguir dando vueltas.
   ------------------------------------------------------------ */
function pagina({ token, error, origen }) {
  const carga = token
    ? JSON.stringify({ token, provider: 'github' })
    : JSON.stringify({ message: error });

  const tipo = token ? 'success' : 'error';

  const cuerpo = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${token ? 'Entrando' : 'No se pudo entrar'}</title>
<style>
  body{font:16px/1.5 system-ui,sans-serif;color:#6A6A6A;background:#FDFCF8;
       display:grid;place-items:center;height:100vh;margin:0;text-align:center;padding:24px}
  strong{color:#EE588F}
</style>
</head>
<body>
<p>${token
     ? '<strong>Listo.</strong><br>Ya puedes cerrar esta ventana.'
     : '<strong>No se pudo entrar.</strong><br>' + escapar(error) + '<br><br>Cierra esta ventana e intentalo otra vez.'}</p>
<script>
(function(){
  var mensaje = 'authorization:github:${tipo}:' + ${JSON.stringify(carga)};
  var miOrigen = ${JSON.stringify(origen || '')};

  if (!window.opener) { return; }

  function contesta(e){
    /* Solo se le entrega la llave a nuestro propio sitio. Si
       esta ventana la abrio otra pagina, aqui se corta: la
       llave da permiso de escribir en el repositorio y no se
       le manda a cualquiera que sepa pedirla. */
    if (miOrigen && e.origin !== miOrigen) { return; }
    window.removeEventListener('message', contesta);
    window.opener.postMessage(mensaje, e.origin);
  }

  window.addEventListener('message', contesta, false);

  /* Este primero va con '*' porque todavia no sabemos a quien
     le hablamos, y no lleva nada secreto: solo avisa. */
  window.opener.postMessage('authorizing:github', '*');
})();
</script>
</body>
</html>`;

  return new Response(cuerpo, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Set-Cookie': 'estado_oauth=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0'
    }
  });
}

function escapar(t){
  return String(t || '').replace(/[&<>"']/g, c => (
    { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]
  ));
}
