/* ============================================================
   EL MOTOR DEL SITIO

   Este archivo arma las paginas del sitio con los datos que
   guarda tu panel: la grilla de Work, la galeria de
   Illustration, la lista de Writing y las paginas de cada
   proyecto y cada texto.

   NO lo usa la portada. La portada tiene el suyo, js/portada.js.

   POR QUÉ EXISTE:
   Antes cada proyecto estaba escrito a mano dentro del HTML, en
   tres sitios distintos. Agregar uno significaba editar tres
   archivos sin equivocarse. Ahora todo sale de un solo lugar,
   datos/proyectos.json, y ese archivo es el que va a editar tu
   panel de administración.

   TÚ NO TIENES QUE TOCAR ESTE ARCHIVO NUNCA.
   ============================================================ */


/* ------------------------------------------------------------
   1. LAS ETIQUETAS

   Las etiquetas se guardan en minúscula y sin símbolos, porque
   así son fáciles de comparar para la máquina. Pero a la gente
   hay que mostrarle "UX/UI", no "uxui". Esta tabla traduce.

   Si algún día agregas una categoría nueva, va aquí y también
   en el desplegable de work.html.
   ------------------------------------------------------------ */
const NOMBRES_ETIQUETAS = {
  uxui: 'UX/UI',
  branding: 'Branding',
  editorial: 'Editorial',
  packaging: 'Packaging',
  motion: 'Motion',
  illustration: 'Illustration'
};


/* ------------------------------------------------------------
   2. ESCAPAR EL TEXTO ANTES DE METERLO EN LA PÁGINA

   Todo lo que escribes en el panel entra aquí como texto y
   sale como HTML. Si un título llevara un < o un >, el
   navegador lo leería como una etiqueta en vez de como un
   carácter. Esta función convierte esos cinco caracteres en
   su versión inofensiva.

   Es la medida de seguridad estándar contra inyección de
   HTML. Aquí el único que escribe eres tú, así que es un
   cinturón más que un paracaídas, pero el repositorio es
   público y el cinturón no cuesta nada.
   ------------------------------------------------------------ */
function limpio(valor) {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


/* ------------------------------------------------------------
   3. TRAER LOS DATOS

   fetch() va a buscar el archivo. Como tarda un instante, todo
   lo que dependa de él tiene que esperarlo: eso es lo que hacen
   async y await.

   ⚠️ IMPORTANTE: esto NO funciona abriendo el HTML con doble
   clic. Los navegadores no dejan que una página abierta desde
   el disco lea otros archivos del disco, por seguridad.
   Para probarlo en tu computadora necesitas Live Server, la
   extensión de VS Code. Publicado en Netlify funciona siempre.
   ------------------------------------------------------------ */
/* El archivo se pide UNA vez por visita y se guarda aquí.
   Antes la portada lo pedía dos veces y la página de un
   proyecto otra vez más: el navegador bajaba lo mismo
   tres veces. */
const cache = {};

async function datosDe(archivo) {
  if (!cache[archivo]) {
    cache[archivo] = fetch(archivo)
      .then(r => {
        /* fetch NO falla con un 404: te devuelve la pagina de
           error tan contento. Sin esta comprobacion, el .json()
           de abajo intentaba leer HTML como si fueran datos y
           reventaba con un mensaje que no decia nada util. */
        if (!r.ok) {
          const fallo = new Error(archivo + ' respondió ' + r.status);
          /* El número viaja con el error. Lo necesita quien lo
             recoge para distinguir dos cosas que NO son iguales:
             un 404 (el archivo todavía no existe porque el panel
             aún no guardó nada: eso es «vacío») de cualquier otro
             fallo (eso sí es un error y hay que decirlo). */
          fallo.estado = r.status;
          throw fallo;
        }
        return r.json();
      })
      .catch(e => {
        /* ⚠️ Un intento más antes de darse por vencido, y solo
           si el fallo fue de CONEXIÓN.

           Un `fetch` que se corta a medio camino no trae estado
           (no hubo respuesta que tuviera número), y eso es lo
           que distingue «se cayó la conexión un segundo» de «el
           servidor contestó 404». El primero se arregla solo
           preguntando otra vez; el segundo no, y reintentarlo
           sería hacer esperar a alguien para nada.

           Pasó el 29/12: ella clickeó una etiqueta del About,
           Work abrió, y los proyectos no cargaron. Con un
           reintento, eso no se habría visto nunca. */
        if (e.estado === undefined) {
          return fetch(archivo).then(r => {
            if (!r.ok) {
              const fallo = new Error(archivo + ' respondió ' + r.status);
              fallo.estado = r.status;
              throw fallo;
            }
            return r.json();
          });
        }
        throw e;
      })
      .catch(e => {
        /* Y esto es lo importante: si fallo, se borra de la
           memoria. Antes quedaba guardado el fallo, asi que
           cualquier intento posterior en la misma visita volvia
           a fallar solo, sin ni siquiera preguntar de nuevo. */
        delete cache[archivo];
        throw e;
      });
  }
  return cache[archivo];
}


/* ------------------------------------------------------------
   EL AVISO DE QUE ALGO NO CARGO

   Dice las dos cosas: que paso y que hacer. Un error que solo
   dice que fallo deja a alguien mirando una pantalla vacia sin
   saber si es su internet, su navegador o el sitio.
   ------------------------------------------------------------ */
function avisoDeFallo(zona, error) {
  if (!zona) return;

  /* El motivo de verdad va a la consola. El aviso de la pantalla
     tiene que ser corto y en el idioma del sitio, pero cuando
     esto falla hace falta saber POR QUÉ: si fue el archivo que
     no estaba, el JSON roto o la conexión cortada. Sin esta
     línea, un fallo pasajero no deja ni rastro y solo queda
     volver a intentar a ciegas. */
  if (error) console.error('[portafolio] no cargaron los datos:', error);

  zona.innerHTML =
    '<p class="sin-resultados">' +
      'This did not load.<br>' +
      'Reload the page and it should come back.' +
    '</p>';
}

/* ------------------------------------------------------------
   404 NO ES UN ERROR: ES QUE TODAVÍA NO HAY NADA

   Los archivos de datos los crea el panel la primera vez que
   guardas algo de esa sección. Hasta entonces no existen y el
   servidor responde 404. Eso NO es un fallo: es que la sección
   está vacía, y así hay que decirlo.

   Cualquier otra cosa (sin internet, el servidor caído, el JSON
   roto) sí es un fallo y lleva el aviso de recargar.

   Antes cada página decidía esto por su cuenta y decidían
   distinto: ante el mismo 404, Work y Writing decían «esto no
   cargó» mientras Illustration decía «no hay dibujos todavía».
   Ahora las tres preguntan aquí.
   ------------------------------------------------------------ */
function esQueAunNoHayNada(e) {
  return !!(e && e.estado === 404);
}

async function traerProyectos() {
  const datos = await datosDe('datos/proyectos.json');

  return datos.proyectos
    // Fuera los que tengas ocultos
    .filter(p => p.visible)
    // Del más nuevo al más viejo
    .sort((a, b) => b.anio - a.anio);
}


/* ------------------------------------------------------------
   4. ARMAR UNA TARJETA DE LA GRILLA DE WORK
   ------------------------------------------------------------ */
function tarjetaProyecto(p) {
  // Las etiquetas, traducidas y separadas por comas
  const etiquetasVisibles = p.etiquetas
    .map(e => limpio(NOMBRES_ETIQUETAS[e] || e))
    .join(', ');

  /* Si tiene portada se pone; si no, queda el bloque gris.
     loading="lazy" es lo que hace que el navegador no baje las
     imágenes de abajo hasta que te acerques a ellas.

     ⚠️ UNA PORTADA PUEDE SER UN VÍDEO, no solo una imagen.
     Antes aquí solo había <img>, así que el día que una portada
     fuera un .mp4 la ficha salía en blanco y costaría entender
     por qué. Apareció el 29/12 al convertir el GIF de Bad
     Bunny: pesaba 18,3 MB y era la portada de la grilla, o sea
     que Work entero cargaba 18 MB antes de enseñar nada.

     El vídeo va mudo y en bucle, igual que en la galería: aquí
     es una miniatura, no algo que alguien se ponga a ver. */
  const portadaEsVideo = /\.(mp4|webm|mov|m4v)$/i.test(p.portada || '');
  const imagen = !p.portada
    ? ''
    : portadaEsVideo
      ? `<video src="${limpio(p.portada)}" autoplay loop muted playsinline
                preload="metadata" aria-label="${limpio(p.titulo)}"></video>`
      : `<img src="${limpio(p.portada)}" alt="${limpio(p.titulo)}" loading="lazy" decoding="async">`;

  // El año solo se muestra si hay fecha escrita
  const anio = p.fecha ? ` • ${limpio(p.fecha)}` : '';

  return `
    <a href="proyecto.html?p=${encodeURIComponent(p.id)}" class="pieza" data-tags="${limpio(p.etiquetas.join(','))}">
      <div class="pieza-imagen">${imagen}</div>
      <h2 class="pieza-titulo">${limpio(p.titulo)}${anio}</h2>
      <p class="pieza-tags">${etiquetasVisibles}</p>
    </a>
  `;
}


/* ------------------------------------------------------------
   5. PINTAR LA GRILLA DE WORK
   ------------------------------------------------------------ */
async function pintarGrilla() {
  const grilla = document.getElementById('grilla');
  if (!grilla) return;   // no estamos en Work, no hacemos nada

  let proyectos;
  try {
    proyectos = await traerProyectos();
  } catch (e) {
    if (!esQueAunNoHayNada(e)) { avisoDeFallo(grilla, e); return; }
    proyectos = [];   /* el panel todavía no guardó ninguno */
  }

  /* Cero proyectos no es lo mismo que cero resultados del filtro,
     y antes se trataban igual: la pagina quedaba completamente en
     blanco debajo del titular, sin una sola palabra. Quien entraba
     no sabia si el sitio estaba roto o si de verdad no habia nada.

     Y el filtro sobra: ofrecer "filtrar por categoria" cuando no
     hay nada que filtrar es pedirle trabajo a alguien para que no
     pase nada. */
  if (!proyectos.length) {
    grilla.innerHTML =
      '<p class="sin-resultados">' +
        'No projects here yet.<br>' +
        'In the meantime, there are drawings over in ' +
        '<a href="illustration.html">Illustration</a>.' +
      '</p>';
    const filtros = document.querySelector('.filtros');
    if (filtros) filtros.hidden = true;
    return;
  }

  /* Los dos avisos dicen dos cosas: que pasa y que hacer. Un
     aviso que solo dice "no hay nada" deja a alguien mirando una
     pantalla vacia sin saber si se equivoco el o la pagina. */
  grilla.innerHTML = proyectos.map(tarjetaProyecto).join('')
    + '<p class="sin-resultados" id="sin-resultados" style="display:none;">'
    +   'Nothing in this category yet.<br>'
    +   'Clear the filter above to see everything.'
    + '</p>';

  // El filtro se conecta DESPUÉS de que las tarjetas existan.
  // Antes no habría nada que filtrar.
  conectarFiltro();
}


/* ------------------------------------------------------------
   6. EL FILTRO POR CATEGORÍA
   Esconde las piezas que no tienen la etiqueta elegida.
   ------------------------------------------------------------ */
function conectarFiltro() {
  const filtro  = document.getElementById('filtro');
  const limpiar = document.getElementById('limpiar');
  const vacio   = document.getElementById('sin-resultados');
  if (!filtro) return;

  function aplicar() {
    const elegida = filtro.value;
    let visibles = 0;

    document.querySelectorAll('.pieza').forEach(pieza => {
      const tags = pieza.dataset.tags.split(',');
      const pasa = elegida === '' || tags.includes(elegida);

      pieza.classList.toggle('oculta', !pasa);
      if (pasa) visibles++;
    });

    vacio.style.display = visibles === 0 ? 'block' : 'none';

    // La clase va en la CAJA y no en el select: el borde es
    // de la caja. Está explicado en el CSS, bloque W2.
    document.getElementById('filtro-caja')
      .classList.toggle('activo', elegida !== '');
  }

  filtro.addEventListener('change', aplicar);

  limpiar.addEventListener('click', () => {
    filtro.value = '';
    aplicar();
    /* Al limpiar se borra el filtro de la dirección también. Si
       no, la barra seguiría diciendo "?filtro=uxui" con todo
       visible, y al recargar volvería el filtro que ella acaba
       de quitar. */
    history.replaceState(null, '', location.pathname);
  });

  /* ---- El filtro puede venir en la dirección ----

     work.html?filtro=uxui abre Work con esa categoría ya
     elegida. Es lo que usan las etiquetas de la banda del
     About: cada una lleva aquí con su filtro puesto, en vez de
     dejar a alguien en la grilla entera buscándolo a mano.

     Se comprueba que la categoría EXISTA antes de aplicarla. Si
     alguien escribe cualquier cosa en la dirección, o si algún
     día se renombra una etiqueta y queda un enlace viejo dando
     vueltas, Work abre entero en vez de abrir vacío sin
     explicar por qué. */
  const pedido = new URLSearchParams(location.search).get('filtro');

  if (pedido && [...filtro.options].some(o => o.value === pedido)) {
    filtro.value = pedido;
    aplicar();
  }
}



/* ------------------------------------------------------------
   7. LA PÁGINA DE UN PROYECTO

   Hay UN solo archivo, proyecto.html, que sirve para todos.
   Cuál mostrar se decide por la dirección:

     proyecto.html?p=skinbro

   Ese "?p=skinbro" se llama parámetro. El JavaScript lo lee,
   busca ese proyecto en los datos y arma la página con él.

   POR QUÉ ASÍ: la alternativa era un archivo HTML por proyecto,
   y entonces crear uno nuevo desde el panel no bastaría: habría
   que crear también su página. Con esto, el panel crea el
   proyecto y la página existe sola.
   ------------------------------------------------------------ */
async function pintarProyecto() {
  const cont = document.getElementById('proyecto');
  if (!cont) return;   // no estamos en una página de proyecto

  // Leer el ?p= de la dirección
  const id = new URLSearchParams(location.search).get('p');

  const todos = (await datosDe('datos/proyectos.json')).proyectos;
  const p = todos.find(x => x.id === id);

  // Si la dirección apunta a algo que no existe
  if (!p) {
    cont.innerHTML = `
      <section class="proyecto-cabecera">
        <div>
          <a href="work.html" class="volver">&#8249; All work</a>
          <h1 class="proyecto-titulo-grande">Project not found</h1>
          <p class="proyecto-descripcion">
            This project doesn&rsquo;t exist, or it isn&rsquo;t published yet.
          </p>
        </div>
      </section>`;
    return;
  }

  document.title = `${p.titulo} — Carlota Corzo`;

  const etiquetas = p.etiquetas
    .map(e => `<li>${limpio(NOMBRES_ETIQUETAS[e] || e)}</li>`)
    .join('');

  /* Los enlaces de debajo de la descripción: el proyecto
     completo en Behance, una publicación que lo levantó, lo que
     sea. Los pones tú desde el panel; si no hay ninguno, no se
     dibuja nada.

     ⚠️ Se comprueba que la dirección empiece por http:// o
     https:// y se descarta la que no. No es desconfianza del
     panel, es que un href puede llevar 'javascript:' adentro y
     entonces el enlace deja de ser un enlace y pasa a ser
     código. El panel ya lo pide bien; esto es el cinturón. */
  const enlacesProyecto = (p.enlaces || [])
    .filter(l => l && l.url && /^https?:\/\//i.test(l.url.trim()))
    .map(l => `
      <li>
        <a href="${limpio(l.url.trim())}" target="_blank" rel="noopener noreferrer">
          ${limpio(l.texto || l.url)}<span class="flecha-enlace" aria-hidden="true">&#8599;</span>
        </a>
      </li>
    `).join('');

  /* Las piezas del proyecto. Cada una trae su ancho; si no, media.

     Pueden ser imagen o video: se mira la extensión del archivo
     y se dibuja una cosa u otra. Es el mismo campo del panel,
     así que tú subes y ya; no tienes que decir qué es.

     Los videos van sin sonido, en bucle y sin controles, como
     una imagen que se mueve. Es lo que pide una animación corta:
     poner un botón de play es pedirle permiso a alguien que vino
     justamente a verla. Si prefieres el botón, en el panel hay
     un campo para eso, pieza por pieza.

     Excepción: si en su sistema está puesto "reducir movimiento"
     (lo activa quien se marea con las animaciones), no se
     reproduce sola. Se le dan los controles y decide. */
  const ES_VIDEO = /\.(mp4|webm|mov|m4v)$/i;
  const menosMovimiento =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const imagenes = (p.imagenes || []).map(img => {
    const archivo = limpio(img.archivo || '');
    const alt = limpio(img.alt || '');

    let pieza;
    if (ES_VIDEO.test(archivo)) {
      /* playsinline es por el iPhone: sin eso, al llegar a este
         video abre el reproductor a pantalla completa y te saca
         de la página. muted no es decorativo, es obligatorio:
         ningún navegador deja que algo arranque con sonido.

         preload="metadata" baja solo el encabezado del archivo
         (unos kilobytes), no el video entero. En una página con
         cuatro videos, esa diferencia es que cargue o que no. */
      pieza = (img.reproduccion === 'controles' || menosMovimiento)
        ? `<video src="${archivo}" controls preload="metadata" playsinline
                  ${alt ? `aria-label="${alt}"` : ''}></video>`
        : `<video src="${archivo}" autoplay loop muted playsinline
                  preload="metadata" ${alt ? `aria-label="${alt}"` : ''}></video>`;
    } else {
      pieza = `<img src="${archivo}" alt="${alt}" loading="lazy" decoding="async">`;
    }

    return `
    <figure class="${limpio(img.ancho || 'mitad')}">
      ${pieza}
      ${img.pie ? `<figcaption>${limpio(img.pie)}</figcaption>` : ''}
    </figure>`;
  }).join('');

  // Anterior y siguiente, calculados solos a partir del orden
  const visibles = todos.filter(x => x.visible).sort((a, b) => b.anio - a.anio);
  const i = visibles.findIndex(x => x.id === p.id);
  const anterior = visibles[i - 1];
  const siguiente = visibles[i + 1];

  const enlace = (proy, lado) => {
    if (!proy) return '<span></span>';
    const texto = lado === 'prev' ? 'Previous project' : 'Next project';
    const flecha = lado === 'prev' ? '&#8249;' : '&#8250;';
    const nombre = `<span>${texto}<span class="nombre">${limpio(proy.titulo)}</span></span>`;
    return `<a href="proyecto.html?p=${encodeURIComponent(proy.id)}">${
      lado === 'prev' ? flecha + nombre : nombre + flecha
    }</a>`;
  };

  cont.innerHTML = `
    <section class="proyecto-cabecera">
      <div>
        <a href="work.html" class="volver">&#8249; All work</a>
        <h1 class="proyecto-titulo-grande">${limpio(p.titulo)}</h1>
        <p class="proyecto-descripcion">${limpio(p.descripcion || '')}</p>
        ${enlacesProyecto ? `<ul class="proyecto-enlaces">${enlacesProyecto}</ul>` : ''}
      </div>
      <div class="proyecto-ficha">
        ${p.fecha ? `<p class="proyecto-fecha">${limpio(p.fecha)}</p>` : ''}
        <ul class="proyecto-tags">${etiquetas}</ul>
      </div>
    </section>

    ${imagenes ? `<section class="galeria${p.anchoCompleto ? ' galeria--ancha' : ''}">${imagenes}</section>` : ''}

    ${(anterior || siguiente) ? `
      <nav class="nav-proyectos">
        ${enlace(anterior, "prev")}
        ${enlace(siguiente, "next")}
      </nav>` : ""}
  `;
}


/* ------------------------------------------------------------
   8. LA LISTA DE WRITING
   Mismo mecanismo que los proyectos, con su propio archivo.
   ------------------------------------------------------------ */
async function pintarWriting() {
  const lista = document.getElementById('writing');
  if (!lista) return;

  let entradas;
  try {
    entradas = (await datosDe('datos/writing.json')).entradas
      .filter(e => e.visible)
      // De la más nueva a la más vieja. Las fechas en formato
      // año-mes-día se ordenan solas comparándolas como texto.
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  } catch (e) {
    if (!esQueAunNoHayNada(e)) { avisoDeFallo(lista, e); return; }
    entradas = [];   /* el panel todavía no guardó ninguna */
  }

  if (entradas.length === 0) {
    lista.innerHTML =
      '<p class="sin-resultados">' +
        'Nothing written here yet.<br>' +
        'There is finished work over in ' +
        '<a href="work.html">Work</a>.' +
      '</p>';
    return;
  }

  lista.innerHTML = entradas.map(e => `
    <a href="texto.html?t=${encodeURIComponent(e.id)}" class="entrada">
      <p class="entrada-fecha"><time datetime="${limpio(e.fecha)}">${limpio(e.fechaVisible)}</time></p>
      <h2>${limpio(e.titulo)}</h2>
      <p class="entrada-bajada">${limpio(e.bajada)}</p>
    </a>
  `).join('');
}


/* ------------------------------------------------------------
   9. LA PÁGINA DE UN TEXTO

   Igual que la de proyecto: un solo archivo, texto.html, y
   cuál mostrar lo decide la dirección (?t=el-id).

   Lo distinto es que el texto que escribes en el panel está
   en Markdown, que es el mismo formato de tus notas de
   Obsidian: los ## son títulos, los ** son negritas. Aquí se
   convierte a HTML con una librería llamada marked, que se
   carga solo en esta página.
   ------------------------------------------------------------ */
async function pintarTexto() {
  const cont = document.getElementById('texto');
  if (!cont) return;

  const id = new URLSearchParams(location.search).get('t');

  const todas = (await datosDe('datos/writing.json')).entradas;
  const e = todas.find(x => x.id === id && x.visible);

  if (!e) {
    cont.innerHTML = `
      <section class="texto-cabecera">
        <a href="writing.html" class="volver">&#8249; All writing</a>
        <h1 class="texto-titulo">Not found</h1>
        <p class="texto-bajada">
          This piece doesn&rsquo;t exist, or it isn&rsquo;t published yet.
        </p>
      </section>`;
    return;
  }

  document.title = `${e.titulo} — Carlota Corzo`;

  // Convertir el Markdown a HTML. Si la librería no cargó
  // (sin internet, por ejemplo), al menos se muestra el texto
  // plano en vez de no mostrar nada.
  let cuerpo;
  if (e.texto) {
    cuerpo = window.marked
      ? window.marked.parse(e.texto)
      : `<p>${e.texto.replace(/\n\n/g, '</p><p>')}</p>`;
  } else {
    cuerpo = '<p class="texto-pendiente">Coming soon.</p>';
  }

  /* La foto de arriba. Es opcional: si no la pusiste en el
     panel, aquí no queda ni el hueco.

     El alt sale vacío a propósito cuando no escribiste qué se
     ve: un alt vacío le dice al lector de pantalla "esto es
     decoración, sáltatelo", que es mejor que leerle en voz alta
     el nombre del archivo. */
  const foto = e.imagen ? `
    <figure class="texto-foto">
      <img src="${limpio(e.imagen)}" alt="${limpio(e.imagenAlt || '')}"
           loading="eager" decoding="async">
      ${e.imagenPie ? `<figcaption>${limpio(e.imagenPie)}</figcaption>` : ''}
    </figure>` : '';

  /* Anterior y siguiente, igual que entre proyectos: salen
     solos del orden de la lista, sin que haya que enlazarlos a
     mano. Ordenadas por fecha, de la más nueva a la más vieja,
     que es como se ven en Writing. */
  const visibles = todas
    .filter(x => x.visible)
    .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  const i = visibles.findIndex(x => x.id === e.id);
  const anterior = visibles[i - 1];
  const siguiente = visibles[i + 1];

  const enlace = (ent, lado) => {
    if (!ent) return '<span></span>';
    const texto = lado === 'prev' ? 'Previous piece' : 'Next piece';
    const flecha = lado === 'prev' ? '&#8249;' : '&#8250;';
    const nombre = `<span>${texto}<span class="nombre">${limpio(ent.titulo)}</span></span>`;
    return `<a href="texto.html?t=${encodeURIComponent(ent.id)}">${
      lado === 'prev' ? flecha + nombre : nombre + flecha
    }</a>`;
  };

  cont.innerHTML = `
    <a href="writing.html" class="volver volver--texto">&#8249; All writing</a>

    ${foto}

    <header class="texto-cabecera">
      <h1 class="texto-titulo">${limpio(e.titulo)}</h1>
      <p class="texto-bajada">${limpio(e.bajada)}</p>
      <p class="texto-fecha"><time datetime="${limpio(e.fecha)}">${limpio(e.fechaVisible)}</time></p>
    </header>

    <article class="texto-cuerpo">${cuerpo}</article>

    ${(anterior || siguiente) ? `
      <nav class="nav-proyectos">
        ${enlace(anterior, "prev")}
        ${enlace(siguiente, "next")}
      </nav>` : ""}
  `;
}


/* ------------------------------------------------------------
   10. LA GALERÍA DE ILUSTRACIÓN

   Dos cosas: la rejilla de miniaturas, y el visor que se abre
   al hacer clic en una.

   Por qué está separado de la grilla de Work: Work lleva a una
   página por proyecto, donde hay un caso que contar. Aquí no hay
   nada que contar, hay un dibujo que mirar. Mandar a otra
   página para ver una imagen es un paso de más.
   ------------------------------------------------------------ */

/* Las piezas, en el orden en que se van a ver. Se guarda aquí
   arriba porque el visor necesita saber cuál es la siguiente, y
   para eso tiene que conocer la lista entera, no solo la que
   abriste. */
let ILUSTRACIONES = [];
let indiceAbierto = -1;


async function pintarIlustraciones() {
  const zona = document.getElementById('ilustraciones');
  if (!zona) return;   // no estamos en Illustration

  let datos;
  try {
    datos = await datosDe('datos/ilustraciones.json');
  } catch (e) {
    /* ⚠️ UN 404 Y UN FALLO DE RED NO SON LO MISMO.

       404 quiere decir que el archivo todavía no existe porque
       el panel aún no guardó ninguna ilustración. Eso es «vacío»
       de verdad y se dice como tal.

       Cualquier otro fallo (sin internet, el servidor caído, el
       JSON roto) NO es vacío. Antes los dos caían en el mismo
       sitio y la página le decía al visitante «no hay dibujos
       todavía», o sea que por un corte de internet tu portafolio
       afirmaba que no tienes ilustraciones. */
    if (!esQueAunNoHayNada(e)) { avisoDeFallo(zona, e); return; }
    datos = null;   /* el panel todavía no guardó ninguna */
  }

  ILUSTRACIONES = ((datos && datos.ilustraciones) || [])
    .filter(i => i && i.visible && i.imagen);

  if (!ILUSTRACIONES.length) {
    zona.innerHTML =
      '<p class="sin-resultados">' +
        'No drawings here yet.<br>' +
        'There is finished work over in ' +
        '<a href="work.html">Work</a>.' +
      '</p>';
    return;
  }

  zona.innerHTML = ILUSTRACIONES.map((i, n) => `
    <button class="ilustracion" type="button" data-n="${n}">
      <!-- Sin titulo a la vista: lo pidio ella el 28/12. La grilla
           es solo fotos. El titulo sigue viviendo en el alt de la
           imagen, asi que el boton no se queda mudo para un lector
           de pantalla ni para Google. -->
      <span class="ilustracion-marco">
        <img src="${limpio(i.imagen)}" alt="${limpio(i.titulo)}" loading="lazy" decoding="async">
      </span>
    </button>
  `).join('');

  justificarFilas(zona);

  /* Un solo escuchador para toda la rejilla, en vez de uno por
     miniatura. Se llama delegación: el clic burbujea hasta aquí
     y se mira de cuál salió. Con treinta dibujos son treinta
     escuchadores menos. */
  zona.addEventListener('click', (e) => {
    const boton = e.target.closest('.ilustracion');
    if (boton) abrirVisor(Number(boton.dataset.n));
  });

  conectarVisor();
}


/* ------------------------------------------------------------
   EL VISOR
   ------------------------------------------------------------ */
function abrirVisor(n) {
  const visor = document.getElementById('visor');
  if (!visor || !ILUSTRACIONES.length) return;

  // El resto va dando la vuelta: después de la última viene la
  // primera. El % de JavaScript devuelve negativo con números
  // negativos, por eso se suma el largo antes.
  const largo = ILUSTRACIONES.length;
  indiceAbierto = ((n % largo) + largo) % largo;

  const pieza = ILUSTRACIONES[indiceAbierto];

  document.getElementById('visor-imagen').src = pieza.imagen;
  document.getElementById('visor-imagen').alt = pieza.titulo || '';
  document.getElementById('visor-titulo').textContent = pieza.titulo || '';
  document.getElementById('visor-cuenta').textContent = (indiceAbierto + 1) + ' / ' + largo;

  // Con una sola pieza, las flechas no llevan a ningún lado
  const hayVarias = largo > 1;
  document.getElementById('visor-antes').hidden = !hayVarias;
  document.getElementById('visor-despues').hidden = !hayVarias;

  visor.hidden = false;
  visor.setAttribute('aria-hidden', 'false');

  // Se bloquea el desplazamiento de la página de atrás: si no,
  // al rodar la rueda se mueve la página detrás del visor y al
  // cerrarlo estás en otro sitio.
  document.body.classList.add('visor-abierto');

  // El foco al botón de cerrar: quien navega con el teclado
  // tiene que entrar al visor, no quedarse detrás de él.
  document.getElementById('visor-cerrar').focus();
}


function cerrarVisor() {
  const visor = document.getElementById('visor');
  if (!visor || visor.hidden) return;

  visor.hidden = true;
  visor.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('visor-abierto');

  // Se devuelve el foco a la miniatura de donde salió, para no
  // dejar a quien usa teclado al principio de la página.
  const vuelta = document.querySelector('.ilustracion[data-n="' + indiceAbierto + '"]');
  if (vuelta) vuelta.focus();

  indiceAbierto = -1;
}


function conectarVisor() {
  const visor = document.getElementById('visor');
  if (!visor || visor.dataset.conectado) return;
  visor.dataset.conectado = 'si';   // que no se conecte dos veces

  document.getElementById('visor-cerrar').addEventListener('click', cerrarVisor);
  document.getElementById('visor-antes').addEventListener('click', () => abrirVisor(indiceAbierto - 1));
  document.getElementById('visor-despues').addEventListener('click', () => abrirVisor(indiceAbierto + 1));

  /* Clic en el fondo negro: cierra. Pero solo si el clic fue en
     el fondo mismo, no en la imagen ni en los botones; por eso
     se comprueba que el objetivo sea el visor. */
  visor.addEventListener('click', (e) => {
    if (e.target === visor) cerrarVisor();
  });

  /* El teclado. Esc cierra y las flechas pasan de una a otra:
     es lo que la mano intenta sin que nadie se lo diga. */
  document.addEventListener('keydown', (e) => {
    if (visor.hidden) return;
    if (e.key === 'Escape') cerrarVisor();
    if (e.key === 'ArrowLeft') abrirVisor(indiceAbierto - 1);
    if (e.key === 'ArrowRight') abrirVisor(indiceAbierto + 1);
  });

  /* Deslizar en el celular. Se mide de dónde a dónde fue el
     dedo: si recorrió más de 50px en horizontal, cuenta como
     pasar de página. Menos de eso suele ser un toque torcido. */
  let partida = null;
  visor.addEventListener('touchstart', (e) => {
    partida = e.changedTouches[0].clientX;
  }, { passive: true });

  visor.addEventListener('touchend', (e) => {
    if (partida === null) return;
    const recorrido = e.changedTouches[0].clientX - partida;
    if (Math.abs(recorrido) > 50) {
      abrirVisor(indiceAbierto + (recorrido < 0 ? 1 : -1));
    }
    partida = null;
  }, { passive: true });
}


/* ------------------------------------------------------------
   12. APARECER AL BAJAR

   Los bloques entran suavemente cuando aparecen en pantalla.

   CÓMO FUNCIONA, que es más simple de lo que parece:
   El navegador tiene un vigilante incorporado, IntersectionObserver,
   que avisa cuando un elemento entra en la pantalla. Nosotros le
   damos la lista de qué vigilar, y cuando avisa, le ponemos al
   elemento la clase "visible". El movimiento lo hace el CSS.

   Lo importante: NO está escuchando el scroll todo el rato,
   que es lo que hace lento un sitio. El navegador avisa solo
   cuando pasa algo.
   ------------------------------------------------------------ */
function activarRevelado() {
  // Si alguien pidió menos movimiento en su sistema, nada de esto
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Qué bloques se revelan
  const candidatos = document.querySelectorAll(
    '.work-cabecera, .pieza, .entrada, .about-texto, .about-foto, ' +
    /* ⚠️ La galeria a todo el ancho se queda FUERA del revelado.
       Ella el 29/12: "quita las animaciones de carga o de pasar
       el mouse encima en las fotos de las vistas detalladas en
       work cuando se este en full width".

       Y tiene razon de sobra: ahi las fotos van pegadas, sin un
       pixel de hueco. Si cada una entra subiendo 36px por su
       cuenta, se abre una rendija blanca entre vecinas justo
       donde lo que se buscaba era que se leyeran como una sola
       banda. La animacion peleaba contra el efecto. */
    '.timeline, .tools, .proyecto-cabecera,' +
    '.galeria:not(.galeria--ancha) figure'
  );

  candidatos.forEach(el => el.classList.add('revelar'));

  const vigilante = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visible');
        // Una vez revelado, dejamos de vigilarlo: no hace falta
        // que desaparezca al subir otra vez
        vigilante.unobserve(entrada.target);
      }
    });
  }, {
    // Se dispara cuando asoma un 12% del elemento
    threshold: 0.12,
    // Y 80px antes de que llegue al borde, para que no se vea
    // "aparecer" justo en el filo de la pantalla
    rootMargin: '0px 0px -80px 0px'
  });

  candidatos.forEach(el => vigilante.observe(el));
}


/* ------------------------------------------------------------
   11b. LAS FILAS JUSTIFICADAS DE ILLUSTRATION

   Decidido el 28/12: en cada fila todas las piezas tienen el
   mismo alto, y el ancho de cada una lo manda su proporción.
   Nada se recorta y el borde derecho queda parejo.

   El cálculo, que es de secundaria:

   Si en una fila hay piezas con proporciones r1, r2, r3 y la
   fila tiene que medir A de ancho descontando los huecos,
   entonces el alto de esa fila es

       alto = A / (r1 + r2 + r3)

   y el ancho de cada pieza es su proporción por ese alto. Se
   van metiendo piezas en la fila hasta que el alto que sale es
   menor que el alto deseado, y ahí se cierra la fila.

   La última fila es el caso aparte: si se justificara, sus dos
   piezas quedarían enormes. Se deja con el alto normal y
   alineada a la izquierda, que es como se ve bien.

   Las proporciones no están en el JSON: se miden de las propias
   imágenes cuando cargan. Por eso esto se vuelve a correr cada
   vez que una imagen termina de bajar, y también al cambiar el
   tamaño de la ventana.
   ------------------------------------------------------------ */
function justificarFilas(zona) {
  const piezas = [...zona.querySelectorAll('.ilustracion')];
  if (!piezas.length) return;

  function acomodar() {
    /* OJO con clientWidth: incluye el padding, y la rejilla
       tiene el margen del sitio a los lados. Si se usa tal cual,
       las filas se calculan con 470px de más y nunca llenan. */
    const estilo = getComputedStyle(zona);
    const ancho  = zona.clientWidth
                 - parseFloat(estilo.paddingLeft)
                 - parseFloat(estilo.paddingRight);
    if (!ancho || ancho < 0) return;

    const hueco = parseFloat(estilo.columnGap) || 0;

    // El alto al que se apunta. Más alto en pantalla ancha,
    // más bajo en angosta, para que siempre entren varias por
    // fila en vez de una sola gigante.
    const altoIdeal = ancho > 900 ? 380 : 200;

    // La proporción de cada pieza. Si la imagen todavía no
    // cargó se usa 1, y cuando cargue esto se vuelve a correr.
    const prop = piezas.map(p => {
      const img = p.querySelector('img');
      return (img && img.naturalWidth && img.naturalHeight)
        ? img.naturalWidth / img.naturalHeight
        : 1;
    });

    let fila = [];      // los índices de la fila que se está armando
    let suma = 0;       // la suma de sus proporciones

    const cerrarFila = (justificada) => {
      if (!fila.length) return;
      const disponible = ancho - hueco * (fila.length - 1);
      const alto = justificada ? disponible / suma : altoIdeal;
      fila.forEach(n => {
        piezas[n].style.setProperty('--h', alto + 'px');
        piezas[n].style.setProperty('--w', (prop[n] * alto) + 'px');
      });
      fila = [];
      suma = 0;
    };

    piezas.forEach((p, n) => {
      fila.push(n);
      suma += prop[n];
      const disponible = ancho - hueco * (fila.length - 1);
      // Si con una más la fila ya no da el alto deseado, se cierra
      if (disponible / suma < altoIdeal) cerrarFila(true);
    });

    cerrarFila(false);   // la última, sin justificar
  }

  // Cada imagen que termina de cargar trae una proporción nueva,
  // así que hay que rehacer las filas. Se agrupan los avisos en
  // un solo recálculo por fotograma: con treinta dibujos, treinta
  // recálculos seguidos trabarían la página.
  let pedido = null;
  const rehacer = () => {
    if (pedido) return;
    pedido = requestAnimationFrame(() => { pedido = null; acomodar(); });
  };

  piezas.forEach(p => {
    const img = p.querySelector('img');
    if (img && !img.complete) img.addEventListener('load', rehacer, { once: true });
  });

  // Y al cambiar el ancho de la ventana, porque el alto de cada
  // fila depende de ese ancho.
  if (window.ResizeObserver) new ResizeObserver(rehacer).observe(zona);
  else window.addEventListener('resize', rehacer);

  acomodar();
}


/* ------------------------------------------------------------
   13. COPIAR EL CORREO

   El pie no tiene página de contacto detrás: tiene el correo.
   Un enlace mailto abre el programa de correo de la máquina, y
   en una computadora prestada o sin cuenta configurada eso no
   hace nada. Copiarlo al portapapeles siempre funciona.

   El botón avisa que copió. Sin ese aviso no hay manera de
   saber si el clic sirvió, y la gente lo aprieta tres veces.
   ------------------------------------------------------------ */
function conectarCopiarCorreo() {
  document.querySelectorAll('[data-correo]').forEach(boton => {
    boton.addEventListener('click', async () => {
      const correo = boton.dataset.correo;
      const antes  = boton.textContent;

      try {
        await navigator.clipboard.writeText(correo);
        boton.textContent = 'Copied';
      } catch (e) {
        // El navegador no dejó copiar (pasa en páginas sin
        // https). Entonces al menos se muestra, para copiarlo
        // a mano.
        boton.textContent = correo;
      }

      boton.setAttribute('data-copiado', '');
      setTimeout(() => {
        boton.textContent = antes;
        boton.removeAttribute('data-copiado');
      }, 2000);
    });
  });
}


/* ------------------------------------------------------------
   14. LA LÍNEA "I'M A" DEL ABOUT

   Cambia la palabra cada 1.8 segundos: designer, illustrator,
   storyteller. "I'm a" no se mueve.

   Dos cosas que parecen detalles y no lo son:

   1. El hueco de la palabra tiene reservado el ancho de la más
      larga. Si no, la línea entera se encoge y se estira cada
      vez que cambia, y eso marea.

   2. Con el movimiento reducido activado se queda fija en
      "designer" y no cambia nunca. Una palabra que salta sola
      es justo lo que esa preferencia pide evitar.
   ------------------------------------------------------------ */
function animarSoyUn() {
  const hueco = document.getElementById('soy-un');
  if (!hueco) return;

  const palabras = ['designer', 'illustrator', 'storyteller'];

  hueco.textContent = palabras[0];
  hueco.closest('.soy').classList.add('encendida');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let n = 0;
  setInterval(() => {
    n = (n + 1) % palabras.length;
    hueco.style.opacity = '0';
    setTimeout(() => {
      hueco.textContent = palabras[n];
      hueco.style.opacity = '1';
    }, 220);
  }, 1800);
}


/* ------------------------------------------------------------
   15. ARRANCAR
   Se ejecutan todos; cada uno comprueba si le toca.
   ------------------------------------------------------------ */
conectarCopiarCorreo();
animarSoyUn();


// Los que pintan contenido devuelven una promesa: hay que
// esperarlos antes de revelar, porque si no las tarjetas de
// Work todavía no existirían cuando el vigilante mire.
//
// allSettled y no all: all se rinde en cuanto UNO falla, y
// entonces el revelado no llega a correr. Con allSettled, si
// un archivo de datos faltara, esa parte de la página se queda
// vacía pero el resto del sitio sigue entero.
Promise.allSettled([
  pintarGrilla(),
  pintarProyecto(),
  pintarWriting(),
  pintarTexto(),
  pintarIlustraciones()
]).then(activarRevelado);
