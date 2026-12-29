/* ============================================================
   LA PORTADA

   Hace tres cosas:

   1. Abre la ficha de la esquina cuando clickeas un objeto del
      collage, y la cierra con la X, con Esc o clickeando fuera.
   2. Marca el objeto elegido y baja los otros cuatro.
   3. Detiene el balanceo de las polaroids mientras hay algo
      abierto o el mouse esta encima.

   Esta pagina NO carga js/sitio.js: no tiene ni grilla ni datos
   que traer. Todo lo suyo esta aqui.
   ============================================================ */

/* Textos provisionales. Escritos para tener algo real en pantalla;
   Lola los corrige. */
const CORREO = 'carlota.belen.30@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/in/carlota-corzo/';

/* Los textos son de ella. Cada uno es una LISTA de líneas: lo
   que va en renglones distintos va en elementos distintos, y
   entre ellos se mete un <br>. Así el salto es parte del texto y
   no depende de dónde caiga el ancho de la ficha. */
const FICHAS = {
  work: {
    titulo: 'My work',
    texto: [
      'I work across UX/UI, branding, editorial, packaging and motion.',
      'They look like different jobs, but they\u2019re the same one: understanding what someone needs to say, and finding the form that says it.'
    ],
    ir: { href: 'work.html', texto: 'Go to my work \u2192' }
  },
  illustration: {
    titulo: 'My illustration',
    texto: ['Before there\u2019s a drawing there\u2019s an idea, so concept and art direction come first.'],
    ir: { href: 'illustration.html', texto: 'Go to my illustration \u2192' }
  },
  writing: {
    titulo: 'My writing',
    texto: ['Reflections on the case studies behind the work, and whatever else about design I happen to be thinking about.'],
    ir: { href: 'writing.html', texto: 'Go to my writing \u2192' }
  },
  about: {
    titulo: 'About me',
    /* ⚠️ ESTE TEXTO LO ESCRIBIÓ ELLA. NO SE RETOCA.

       Lo mandó el 28/12 después de tumbar dos versiones mías.
       Va palabra por palabra como lo escribió; lo único que se
       tocó fue «ideass», que llevaba una s de más.

       Si algún día hay que cambiarlo, se le pregunta: es su voz,
       no una frase de relleno que se pueda reescribir. */
    texto: [
      'I’m a graphic designer with an endless curiosity for art, culture and the little details people often overlook.',
      'I have too many ideas and a love for learning new things.'
    ],
    ir: { href: 'about.html', texto: 'Go to about me \u2192' }
  },
  contact: {
    titulo: 'Write to me',
    texto: [
      'About a project, a question, or something here that made you stop and look.',
      'I answer all of them.'
    ],
    contacto: true
  }
};

const portada = document.getElementById('portada');
const ficha   = document.getElementById('ficha');
const titulo  = document.getElementById('ficha-titulo');
const texto   = document.getElementById('ficha-texto');
const pie     = document.getElementById('ficha-pie');
const objetos = [...document.querySelectorAll('.obj')];

function abrir(boton){
  const datos = FICHAS[boton.dataset.ficha];
  if(!datos) return;

  titulo.textContent = datos.titulo;

  /* El texto se arma línea por línea con un <br> en medio. Se
     usan nodos de texto y no innerHTML: así un apóstrofo o un
     signo raro en los textos de ella nunca puede romper nada. */
  texto.textContent = '';
  const lineas = Array.isArray(datos.texto) ? datos.texto : [datos.texto];
  lineas.forEach((linea, i) => {
    if (i) texto.append(document.createElement('br'));
    texto.append(document.createTextNode(linea));
  });

  pie.innerHTML = '';

  if(datos.contacto){
    const fila = document.createElement('div');
    fila.className = 'ficha__datos';

    /* ⚠️ EL CORREO SE COPIA AL HACER CLIC, NO ABRE EL CORREO.

       Lo pidió ella el 28/12: «quita el copy address, que en
       automático el clickear el correo te lo copie».

       Por eso es un <button> y no un <a href="mailto:">: si
       pareciera un enlace de correo y al pulsarlo copiara, sería
       mentirle a quien lo pulsa. Siendo un botón, lo que hace es
       lo único que puede hacer.

       Lo que se pierde: ya no se abre el programa de correo con
       un clic. A cambio se gana el caso de quien lo lee en el
       celular o en una computadora sin correo configurado, que
       es donde un mailto no lleva a ningún sitio. */
    const mail = document.createElement('button');
    mail.type = 'button';
    mail.className = 'ficha__dato ficha__dato--copia';
    mail.textContent = CORREO;

    const avisoCopia = document.createElement('span');
    avisoCopia.className = 'ficha__copiado';
    avisoCopia.setAttribute('role', 'status');   /* lo anuncia un lector de pantalla */

    mail.addEventListener('click', () => copiarCorreo(mail, avisoCopia));

    const li = document.createElement('a');
    li.className = 'ficha__dato';
    li.href = LINKEDIN;
    li.target = '_blank';
    li.rel = 'noopener';
    li.textContent = 'Linkedin';

    /* El aviso va AL FINAL, detrás de Linkedin. Si va en medio,
       aunque esté vacío parte la fila y Linkedin se cae a un
       renglón nuevo. Al final no empuja a nadie cuando aparece. */
    fila.append(mail, li, avisoCopia);
    pie.append(fila);
  } else {
    const a = document.createElement('a');
    a.className = 'ficha__ir';
    a.href = datos.ir.href;
    a.textContent = datos.ir.texto;
    pie.append(a);
  }

  objetos.forEach(o => o.classList.toggle('activo', o === boton));
  portada.classList.add('abierta', 'quieto');
}

function cerrar(){
  portada.classList.remove('abierta', 'quieto');
  objetos.forEach(o => o.classList.remove('activo'));
}

/* Con un aviso aparte, el botón NO cambia de texto: el correo
   se queda a la vista y el «Copied» sale al lado. Si cambiara,
   la fila se encogería 1,8 segundos y daría un salto, justo
   cuando acabas de pulsar algo.

   Sin aviso (el botón del pie, que pone «Copy email») sí cambia
   el texto, que ahí es lo correcto. */
async function copiarCorreo(boton, aviso){
  const destino = aviso || boton;
  const antes   = aviso ? '' : boton.textContent;
  try{
    await navigator.clipboard.writeText(CORREO);
    destino.textContent = 'Copied';
  }catch(e){
    /* El portapapeles puede estar prohibido (pasa en algunos
       navegadores si la página no va por https). Entonces hay
       que decir qué hacer, no quedarse callado. */
    destino.textContent = aviso ? 'Select it' : CORREO;
  }
  setTimeout(() => { destino.textContent = antes; }, 1800);
}

objetos.forEach(o => o.addEventListener('click', () => abrir(o)));
document.getElementById('cerrar').addEventListener('click', cerrar);

document.addEventListener('keydown', e => {
  if(e.key === 'Escape') cerrar();
});

document.addEventListener('click', e => {
  if(!portada.classList.contains('abierta')) return;
  if(e.target.closest('.obj') || e.target.closest('.ficha')) return;
  cerrar();
});

/* el idle se detiene mientras el mouse está sobre el collage */
const collage = document.getElementById('collage');
collage.addEventListener('mouseenter', () => portada.classList.add('quieto'));
collage.addEventListener('mouseleave', () => {
  if(!portada.classList.contains('abierta')) portada.classList.remove('quieto');
});

document.getElementById('copiar-barra')
  .addEventListener('click', e => copiarCorreo(e.currentTarget));


/* ============================================================
   15. QUÉ DIBUJO ESTÁ DEBAJO DEL MOUSE

   El problema, dicho por ella el 28/12: «paso mouse por el
   polaroid y no logro seleccionar, me sale más el ipad».

   Eran dos cosas a la vez.

   UNA. Cada dibujo es un <button> con un PNG transparente
   dentro, y un botón es un RECTÁNGULO. La tableta ocupa un
   cuadrado de 668 x 668 del que más de la mitad es aire. Ese
   aire se quedaba con el mouse igual que si fuera tableta.

   DOS. El CSS le subía el z-index al dibujo con el mouse
   encima. O sea: tocabas la tableta sin querer, la tableta
   saltaba por encima de todos, y ya no te soltaba. El polaroid
   que estaba pintado encima quedaba inalcanzable por el único
   camino por el que uno llega a él.

   La solución mira el PÍXEL, no el rectángulo. Cada imagen se
   dibuja una vez en un lienzo de memoria y se guarda su canal
   de transparencia. Al mover el mouse se pregunta, de arriba
   hacia abajo: ¿en este punto tu dibujo tiene pintura o es
   aire? El primero que tenga pintura, gana.

   Así el mouse pasa a través del aire de la tableta y llega al
   polaroid, que es lo que ve el ojo.

   ⚠️ Si algo de esto falla (una imagen que no carga, un
   navegador sin lienzo), se vuelve solo al comportamiento de
   antes: los botones reciben clics como siempre. Mira
   `apagarPrecision()` al final.
   ============================================================ */

/* Cuánta pintura hace falta para considerar que hay dibujo.
   Por debajo de esto es sombra suave o borde difuminado, y
   dejarlo pasar es mejor que hacerlo clickeable. */
const PINTURA_MINIMA = 24;      /* de 0 a 255 */

/* El lienzo se guarda chiquito a propósito: 220 px de lado
   alcanzan de sobra para saber si hay dibujo o no, y cinco
   lienzos grandes serían varios megas de memoria por nada. */
const LADO_LIENZO = 220;

const mascaras = new Map();     /* botón -> { ancho, alto, datos } */

function leerMascara(obj) {
  const img = obj.querySelector('img');
  if (!img || !img.naturalWidth) return false;

  const escala = Math.min(1, LADO_LIENZO / Math.max(img.naturalWidth, img.naturalHeight));
  const ancho  = Math.max(1, Math.round(img.naturalWidth  * escala));
  const alto   = Math.max(1, Math.round(img.naturalHeight * escala));

  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const pincel = lienzo.getContext('2d', { willReadFrequently: false });
  pincel.drawImage(img, 0, 0, ancho, alto);

  /* Esto falla si la imagen viniera de otro dominio. Las
     nuestras son del mismo sitio, pero si alguna vez se mueven
     a un CDN, aquí es donde se va a notar. */
  const datos = pincel.getImageData(0, 0, ancho, alto).data;

  /* Solo guardamos la transparencia: una cuarta parte de la
     memoria y es lo único que se consulta. */
  const alfa = new Uint8Array(ancho * alto);
  for (let i = 0, j = 3; i < alfa.length; i++, j += 4) alfa[i] = datos[j];

  mascaras.set(obj, { ancho, alto, alfa });
  return true;
}

/* ¿El punto (x, y), en coordenadas del collage sin escalar,
   cae sobre pintura de este dibujo? */
function hayPintura(obj, x, y) {
  const m = mascaras.get(obj);
  if (!m) return false;

  const ix = obj.offsetLeft, iy = obj.offsetTop;
  const iw = obj.offsetWidth, ih = obj.offsetHeight;
  if (x < ix || y < iy || x >= ix + iw || y >= iy + ih) return false;

  const cx = Math.floor((x - ix) / iw * m.ancho);
  const cy = Math.floor((y - iy) / ih * m.alto);
  return m.alfa[cy * m.ancho + cx] >= PINTURA_MINIMA;
}

/* Los dibujos, del que está más arriba al que está más abajo.
   Se ordena por el z-index que ya tienen en el CSS, que es el
   mismo orden en que se ven. */
const porEncima = [...objetos].sort(
  (a, b) => (parseInt(getComputedStyle(b).zIndex) || 0)
          - (parseInt(getComputedStyle(a).zIndex) || 0)
);

function dibujoEn(clienteX, clienteY) {
  const caja = collage.getBoundingClientRect();

  /* El collage puede estar escalado (--piezas). Se deshace esa
     escala para preguntar en las coordenadas de siempre, que
     son las que usan offsetLeft y compañía.

     Y a propósito NO se usa getBoundingClientRect de cada
     dibujo: el dibujo con el mouse encima crece un 5%, así que
     su caja cambia justo mientras lo estás mirando. Usar la
     caja de verdad haría que crezca, se salga del puntero,
     encoja, vuelva a entrar, y parpadee sin parar. */
  const escala = caja.width / (collage.offsetWidth || caja.width);
  const x = (clienteX - caja.left) / escala;
  const y = (clienteY - caja.top)  / escala;

  for (const obj of porEncima) if (hayPintura(obj, x, y)) return obj;
  return null;
}

let marcado = null;

function marcar(obj) {
  if (obj === marcado) return;
  if (marcado) marcado.classList.remove('encima');
  marcado = obj;
  if (marcado) marcado.classList.add('encima');
  collage.style.cursor = marcado ? 'pointer' : '';
}

function encenderPrecision() {
  /* Los botones dejan de recibir el mouse; lo recibe el collage
     entero y él reparte. Siguen siendo botones de verdad: con
     el teclado se llega igual y Enter los activa. */
  collage.classList.add('con-precision');

  collage.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;   /* en el dedo no hay "pasar por encima" */
    marcar(dibujoEn(e.clientX, e.clientY));
  });

  collage.addEventListener('pointerleave', () => marcar(null));

  collage.addEventListener('click', e => {
    const obj = dibujoEn(e.clientX, e.clientY);
    if (obj) { e.stopPropagation(); abrir(obj); }
  });
}

function apagarPrecision() {
  collage.classList.remove('con-precision');
}

/* Las máscaras necesitan las imágenes ya cargadas. */
function prepararPrecision() {
  let todas = true;
  for (const obj of objetos) if (!leerMascara(obj)) todas = false;
  if (todas) encenderPrecision(); else apagarPrecision();
}

try {
  const imgs = objetos.map(o => o.querySelector('img')).filter(Boolean);
  if (imgs.every(i => i.complete)) {
    prepararPrecision();
  } else {
    Promise.all(imgs.map(i => i.complete ? null : new Promise(res => {
      i.addEventListener('load',  res, { once: true });
      i.addEventListener('error', res, { once: true });
    }))).then(prepararPrecision);
  }
} catch (e) {
  /* Cualquier cosa rara y el collage sigue funcionando como
     antes, con los rectángulos. Vale más eso que nada. */
  apagarPrecision();
}

/* ------------------------------------------------------------
   16. EL BOTÓN DE «LET'S WORK TOGETHER»

   No abre nada nuevo: llama a abrir() con el celular del
   collage, el mismo que ya tiene la ficha de contacto. Por eso
   el celular se enciende como pieza activa cuando lo pulsas.

   Se hace así y no con una ficha aparte para que no haya dos
   sitios donde cambiar el texto de contacto el día que lo
   cambies. Hay uno: FICHAS.contact.
   ------------------------------------------------------------ */
const cta = document.getElementById('cta-contacto');
if (cta) {
  const celular = document.querySelector('.obj--contact');
  if (celular) {
    cta.addEventListener('click', e => {
      e.stopPropagation();   /* si no, el clic de fuera la cierra al instante */
      abrir(celular);
    });
  } else {
    /* Sin el celular no hay ficha que abrir, así que el botón
       sobra: mejor que no esté a que esté y no haga nada. */
    cta.remove();
  }
}
