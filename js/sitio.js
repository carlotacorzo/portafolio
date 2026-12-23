/* ============================================================
   EL MOTOR DEL SITIO

   Este archivo hace una sola cosa: lee tus proyectos del archivo
   de datos y arma con ellos la grilla de Work y el carrusel de
   la portada.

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
    cache[archivo] = fetch(archivo).then(r => r.json());
  }
  return cache[archivo];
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
   3. ARMAR UNA TARJETA DE LA GRILLA DE WORK
   ------------------------------------------------------------ */
function tarjetaProyecto(p) {
  // Las etiquetas, traducidas y separadas por comas
  const etiquetasVisibles = p.etiquetas
    .map(e => limpio(NOMBRES_ETIQUETAS[e] || e))
    .join(', ');

  // Si tiene portada se pone; si no, queda el bloque gris.
  // loading="lazy" es lo que hace que el navegador no baje
  // las imágenes de abajo hasta que te acerques a ellas.
  const imagen = p.portada
    ? `<img src="${limpio(p.portada)}" alt="${limpio(p.titulo)}" loading="lazy" decoding="async">`
    : '';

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
   4. PINTAR LA GRILLA DE WORK
   ------------------------------------------------------------ */
async function pintarGrilla() {
  const grilla = document.getElementById('grilla');
  if (!grilla) return;   // no estamos en Work, no hacemos nada

  const proyectos = await traerProyectos();

  // join('') pega todas las tarjetas en un solo texto
  grilla.innerHTML = proyectos.map(tarjetaProyecto).join('')
    + '<p class="sin-resultados" id="sin-resultados" style="display:none;">No projects in this category yet.</p>';

  // El filtro se conecta DESPUÉS de que las tarjetas existan.
  // Antes no habría nada que filtrar.
  conectarFiltro();
}


/* ------------------------------------------------------------
   5. EL FILTRO POR CATEGORÍA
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
  });
}


/* ------------------------------------------------------------
   6. EL CARRUSEL DE LA PORTADA

   Son las mismas piezas, escritas dos veces seguidas para que
   el bucle no se note. Eso también sale de aquí ahora, así que
   ya no hay que acordarse de agregar la pieza en las dos copias.
   ------------------------------------------------------------ */
async function pintarCarrusel() {
  const pista = document.getElementById('marquee-pista');
  if (!pista) return;   // no estamos en la portada

  const proyectos = await traerProyectos();

  const pieza = (p, duplicada) => {
    const imagen = p.portada
      // En la copia duplicada el alt va vacío: es la misma imagen
      // y no hace falta que un lector de pantalla la lea dos veces
      ? `<img src="${limpio(p.portada)}" alt="${duplicada ? '' : limpio(p.titulo)}" loading="lazy" decoding="async">`
      : '';
    return `<a href="proyecto.html?p=${encodeURIComponent(p.id)}" class="marquee-item">${imagen}</a>`;
  };

  const copia1 = proyectos.map(p => pieza(p, false)).join('');
  const copia2 = proyectos.map(p => pieza(p, true)).join('');

  pista.innerHTML = copia1 + copia2;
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

    ${imagenes ? `<section class="galeria">${imagenes}</section>` : ''}

    <nav class="nav-proyectos">
      ${enlace(anterior, 'prev')}
      ${enlace(siguiente, 'next')}
    </nav>
  `;
}


/* ------------------------------------------------------------
   8. LA LISTA DE WRITING
   Mismo mecanismo que los proyectos, con su propio archivo.
   ------------------------------------------------------------ */
async function pintarWriting() {
  const lista = document.getElementById('writing');
  if (!lista) return;

  const entradas = (await datosDe('datos/writing.json')).entradas
    .filter(e => e.visible)
    // De la más nueva a la más vieja. Las fechas en formato
    // año-mes-día se ordenan solas comparándolas como texto.
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  if (entradas.length === 0) {
    lista.innerHTML = '<p class="sin-resultados">Nothing published yet.</p>';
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

  cont.innerHTML = `
    <section class="texto-cabecera">
      <a href="writing.html" class="volver">&#8249; All writing</a>
      <p class="texto-fecha"><time datetime="${limpio(e.fecha)}">${limpio(e.fechaVisible)}</time></p>
      <h1 class="texto-titulo">${limpio(e.titulo)}</h1>
      <p class="texto-bajada">${limpio(e.bajada)}</p>
    </section>

    <article class="texto-cuerpo">${cuerpo}</article>

    <nav class="nav-proyectos">
      <a href="writing.html"><span>&#8249;</span><span>All writing</span></a>
      <span></span>
    </nav>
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
    // Todavía no existe el archivo: lo crea el panel la primera
    // vez que guardes una ilustración. No es un error.
    datos = null;
  }

  ILUSTRACIONES = ((datos && datos.ilustraciones) || [])
    .filter(i => i && i.visible && i.imagen);

  if (!ILUSTRACIONES.length) {
    zona.innerHTML = '<p class="sin-resultados">Nothing here yet. Come back soon.</p>';
    return;
  }

  zona.innerHTML = ILUSTRACIONES.map((i, n) => `
    <button class="ilustracion" type="button" data-n="${n}">
      <span class="ilustracion-marco">
        <img src="${limpio(i.imagen)}" alt="${limpio(i.titulo)}" loading="lazy" decoding="async">
      </span>
      <span class="ilustracion-titulo">${limpio(i.titulo)}</span>
    </button>
  `).join('');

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
   11. APARECER AL BAJAR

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
    '.hero-izq, .hero-circulo, .capacidades-bloque, .work-cabecera, ' +
    '.pieza, .entrada, .about-texto, .about-foto, .timeline, .tools, ' +
    '.contacto-texto, .formulario, .proyecto-cabecera, .galeria figure'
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
   10b. EL MONTONCITO DE LA PORTADA

   El bloque de ilustración del home lleva tres dibujos
   apilados a la derecha. Salen del mismo archivo que la
   galería, así que se actualizan solos: ella sube una
   ilustración nueva y, si queda entre las tres primeras, el
   home la muestra sin tocar nada.

   Si todavía no hay ninguna, esta función no escribe nada y
   el bloque se queda con su texto. Es mejor que un cuadrito
   gris esperando: el hueco vacío delata el sitio a medio
   hacer, la ausencia no se nota.
   ------------------------------------------------------------ */
async function pintarPilaDeIlustraciones() {
  const pila = document.getElementById('ilustra-pila');
  if (!pila) return;   // no estamos en la portada

  let datos;
  try {
    datos = await datosDe('datos/ilustraciones.json');
  } catch (e) {
    return;   // todavía no hay archivo, y no es un error
  }

  const tres = ((datos && datos.ilustraciones) || [])
    .filter(i => i && i.visible && i.imagen)
    .slice(0, 3);

  if (!tres.length) return;

  /* El alt va vacío: es decoración. El bloque ya dice de qué
     trata, y el botón de al lado lleva a verlas con su nombre.
     Un lector de pantalla no gana nada leyendo tres títulos
     sueltos aquí. */
  pila.innerHTML = tres.map(i =>
    `<img src="${limpio(i.imagen)}" alt="" loading="lazy" decoding="async">`
  ).join('');
}


/* ------------------------------------------------------------
   12. ARRANCAR
   Se ejecutan todos; cada uno comprueba si le toca.
   ------------------------------------------------------------ */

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
  pintarCarrusel(),
  pintarProyecto(),
  pintarWriting(),
  pintarTexto(),
  pintarIlustraciones(),
  pintarPilaDeIlustraciones()
]).then(activarRevelado);
