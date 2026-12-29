/* ============================================================
   EL ABOUT
   Carlota Corzo

   Cuatro cosas, y ninguna indispensable: si este archivo no
   cargara, la página se vería igual y todos los enlaces
   seguirían funcionando. Lo único que se perdería es el
   movimiento.

     1. La palabra que cambia en "I am a ___"
     2. Las tarjetas de los cuatro objetos
     3. Lo que entra al llegar desplazándose
     4. El botón de copiar el correo

   Las medidas y las animaciones están en css/about.css.
   ============================================================ */

const CORREO = 'carlota.belen.30@gmail.com';

/* Si el sistema operativo pide menos movimiento, esto queda en
   true y las dos animaciones que maneja el JavaScript (la
   palabra y la entrada por scroll) no se encienden. Las de CSS
   se apagan solas, en la sección 9 de la hoja. */
const QUIETO = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ============================================================
   1. LA PALABRA QUE CAMBIA

   Tres oficios distintos, no tres sinónimos. Esa es la regla,
   y está cerrada en [[Portafolio — la línea I am a del About]]:
   si rotara entre designer, diseñadora y UX/UI designer, la
   línea se movería mucho y no diría nada nuevo.

   Storyteller va al final porque es la que nadie se espera, y
   es la que une a las otras dos: su hilo es tomar la historia
   de alguien y hacer que entre por los ojos.

   ⚠️ DOS COSAS CERRADAS EL 28/12 QUE NO SE REABREN:

   «no soy writer pero sí storyteller». Es storyteller, no
   writer. Lo volvió a pedir el 29/12.

   «no linkees nada ahí y listo, solo que diga I am a y cambien
   las palabritas». NINGUNA es enlace. Designer e illustrator
   tienen sección propia y storyteller no, así que dos de tres
   linkeadas se ve a medio hacer.
   ============================================================ */
/* ⚠️ El artículo viaja CON la palabra, y no es un capricho.

   La frase es "I am a ___" y la palabra del medio cambia. Con
   el artículo fijo salía "I am a illustrator", que en inglés
   está mal escrito: ahí va "an". No es una sutileza, es la
   clase de error que a quien lee portafolios le salta de una.

   Así que el artículo entra en la lista y se anima con el
   resto. Para que no se vuelva rosa (en el Figma "I am a" es
   negro y solo la palabra es rosa), las letras de antes del
   primer espacio salen marcadas aparte y el CSS las pinta de
   negro. La frase se ve igual que en su diseño y además está
   bien escrita. */
const PALABRAS = [ 'a designer', 'an illustrator', 'a storyteller' ];

const palabra = document.getElementById('palabra');
let cual = 0;

/* ---------- Cómo se arma, letra por letra ----------

   Cada letra es su propio <span> con un número de orden (`--i`).
   El CSS usa ese número para retrasarla: la primera arranca de
   una, la segunda 34 milésimas después, y así. Eso es lo que
   convierte un montón de letras moviéndose en una ola que va de
   izquierda a derecha.

   ⚠️ `aria-label` en la caja, y `aria-hidden` en cada letra.
   Sin eso, un lector de pantalla puede leer "d, e, s, i, g, n,
   e, r" deletreando, porque los <span> parten la palabra. Con
   esto lee «designer» y ya.

   El retraso de la última letra se devuelve, porque es lo que
   dice cuánto dura la ola entera. */
function escribePalabra(texto, clase){
  palabra.textContent = '';

  [...texto].forEach((letra, i) => {
    const s = document.createElement('span');
    /* Todo lo que está antes del primer espacio es el artículo
       ("a" o "an") y se pinta de negro, no de rosa. */
    const esArticulo = i <= texto.indexOf(' ');
    s.className = 'soy__letra ' + clase + (esArticulo ? ' soy__letra--art' : '');
    s.style.setProperty('--i', i);
    s.setAttribute('aria-hidden', 'true');
    /* Un espacio dentro de un inline-block se encoge a nada. El
       espacio duro lo mantiene; por eso el CSS pone white-space
       en `pre`. */
    s.textContent = letra === ' ' ? '\u00A0' : letra;
    palabra.appendChild(s);
  });

  /* La palabra entera, invisible, para quien usa lector de
     pantalla. Va al final para que se lea después de 'I am a'. */
  const leible = document.createElement('span');
  leible.className = 'soy__leible';
  leible.textContent = texto;
  palabra.appendChild(leible);

  return texto.length * 34;
}

/* El cambio son dos olas seguidas: primero se van las letras de
   la palabra de ahora, en orden, y cuando terminó la última
   entran las de la nueva, también en orden.

   La espera no es un número fijo: se calcula con el largo de la
   palabra, porque "illustrator" tiene once letras y "designer"
   ocho. Con un número fijo, la palabra larga se cortaría a la
   mitad de su propia salida. */
function cambiaPalabra(){
  if(!palabra) return;

  const salida = escribePalabra(PALABRAS[cual], 'soy__letra--sale');

  setTimeout(() => {
    cual = (cual + 1) % PALABRAS.length;
    escribePalabra(PALABRAS[cual], 'soy__letra--entra');
  }, 300 + salida);   /* 300 = lo que dura una letra en irse */
}

if(palabra){
  /* La primera también entra letra por letra, al cargar. Si no,
     la palabra aparecería de golpe y recién la segunda se
     animaría, que se lee como que algo se encendió tarde. */
  if(QUIETO){
    /* Con el movimiento reducido se queda fija en designer, que
       es la primera y la que más gente busca. */
    escribePalabra(PALABRAS[0], '');
  }else{
    escribePalabra(PALABRAS[0], 'soy__letra--entra');
    /* 1,8 segundos, que es lo que pide la nota del 28/12 y lo
       que ella volvió a pedir el 29: «algo más rápida».

       Aguanta ser tan corto porque la ola ya se come casi un
       segundo: lo que se ve no es una palabra quieta esperando,
       es una palabra terminando de entrar y empezando a irse. */
    setInterval(cambiaPalabra, 1800);
  }
}


/* ============================================================
   2. LAS TARJETAS DE LOS OBJETOS

   Un clic abre la tarjeta del objeto y apaga los otros tres,
   igual que el collage de la portada. Se cierra con la ✕, con
   Escape, clickeando fuera, o clickeando otra vez el mismo
   objeto.

   ⚠️ Abre con CLIC y no al pasar el mouse. Dos motivos: la
   tarjeta lleva una ✕ dibujada, y una ✕ promete que algo se
   queda abierto; y en celular no existe el "pasar el mouse",
   así que el hover dejaría cuatro dibujos muertos.
   ============================================================ */
const escena   = document.getElementById('about');
const objetos  = [...document.querySelectorAll('.obj')];
const tarjetas = [...document.querySelectorAll('.tarjeta')];

let abierto = null;   /* el botón del objeto abierto, o null */

function cerrarTarjetas(){
  if(!abierto) return;
  const t = document.getElementById(abierto.getAttribute('aria-controls'));
  if(t) t.classList.remove('abierta');
  abierto.classList.remove('activo');
  abierto.setAttribute('aria-expanded', 'false');
  escena.classList.remove('abierta');
  abierto = null;
}

function abrirTarjeta(boton){
  /* El mismo objeto otra vez cierra. Es lo que espera cualquiera
     que acaba de abrirlo sin querer. */
  if(abierto === boton){ cerrarTarjetas(); return; }

  cerrarTarjetas();

  const t = document.getElementById(boton.getAttribute('aria-controls'));
  if(!t) return;

  t.classList.add('abierta');
  boton.classList.add('activo');
  boton.setAttribute('aria-expanded', 'true');
  escena.classList.add('abierta');
  abierto = boton;
}

objetos.forEach(o => {
  o.addEventListener('click', e => {
    e.stopPropagation();
    abrirTarjeta(o);

    /* ⚠️ Soltar el foco cuando el clic vino del mouse.

       Los dibujos son <button>, y un botón clickeado se queda
       con el foco puesto. Encima lleva un aro rosa dibujado
       para quien navega con el teclado, así que el aro se
       quedaba pegado alrededor del objeto después de cerrar la
       tarjeta. Lo dijo el 29/12: «que al seleccionar no se
       quede el borde rosa».

       `e.detail` cuenta los clics del mouse: vale 1 o más si lo
       tocaste con el mouse, y 0 si llegaste con el teclado y
       apretaste Enter o la barra. Así el aro desaparece para el
       mouse y sigue estando para el teclado, que es justo para
       quien se dibujó. */
    if(e.detail > 0) o.blur();
  });
});

tarjetas.forEach(t => {
  /* El clic DENTRO de la tarjeta no la cierra: ahí adentro hay
     un enlace a la playlist y cerrarla al tocarlo sería
     quitársela de la mano. */
  t.addEventListener('click', e => e.stopPropagation());

  t.querySelector('.tarjeta__cerrar')
   .addEventListener('click', () => {
     const b = abierto;
     cerrarTarjetas();
     /* El foco vuelve al objeto. Si no, quien navega con el
        teclado se queda sin sitio donde estar parado. */
     if(b) b.focus();
   });
});

document.addEventListener('click', cerrarTarjetas);
document.addEventListener('keydown', e => {
  if(e.key === 'Escape') cerrarTarjetas();
});


/* ============================================================
   3. LO QUE ENTRA AL LLEGAR

   La página es larga: si todo entrara al cargar, la mitad se
   animaría donde nadie la está mirando y llegaría ya quieta.

   El observador avisa cuando un bloque asoma por abajo, y
   recién ahí se enciende. `unobserve` después: entra UNA vez,
   no cada vez que se pasa por encima. Una animación que se
   repite al subir y bajar marea.
   ============================================================ */
const porRevelar = [...document.querySelectorAll('.revela')];

if(QUIETO || !('IntersectionObserver' in window)){
  /* Sin observador, todo visible desde el principio. Nunca al
     revés: un bloque invisible esperando un aviso que no va a
     llegar es contenido perdido. */
  porRevelar.forEach(el => el.classList.add('vista'));
}else{
  const mirón = new IntersectionObserver((entradas, obs) => {
    entradas.forEach(e => {
      if(!e.isIntersecting) return;
      e.target.classList.add('vista');
      obs.unobserve(e.target);
    });
  }, {
    /* -12% abajo: el bloque entra cuando ya subió un poco, no
       en el instante en que asoma un pixel por el borde. */
    rootMargin: '0px 0px -12% 0px',
    threshold: 0
  });

  porRevelar.forEach(el => mirón.observe(el));
}


/* ============================================================
   4. COPIAR EL CORREO

   El mismo del pie de la portada, con el mismo texto de vuelta.
   Si el portapapeles está prohibido (pasa cuando la página no
   va por https) no se queda callado: escribe el correo para que
   se pueda seleccionar a mano.
   ============================================================ */
const botónCorreo = document.getElementById('copiar-barra');

if(botónCorreo){
  botónCorreo.addEventListener('click', async e => {
    const b = e.currentTarget;
    const antes = b.textContent;
    try{
      await navigator.clipboard.writeText(CORREO);
      b.textContent = 'Copied';
    }catch(err){
      b.textContent = CORREO;
    }
    setTimeout(() => { b.textContent = antes; }, 1800);
  });
}


/* ============================================================
   5. CUANDO NADIE MIRA, NADIE SE MUEVE

   Con la pestaña en segundo plano el balanceo sigue corriendo y
   gasta batería para nadie. La clase `.quieto` lo apaga; está
   en el CSS, en los selectores `.about:not(.quieto)`.
   ============================================================ */
document.addEventListener('visibilitychange', () => {
  escena.classList.toggle('quieto', document.hidden);
});
