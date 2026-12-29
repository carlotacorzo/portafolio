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

   Tres oficios, y cada uno es un enlace a su sección: designer
   lleva a Work, illustrator a Illustration, writer a Writing.

   Eso es lo que la saca de ser decoración. La frase dice tres
   cosas y las tres se pueden comprobar bajando dos dedos: no se
   puede ser impostora de algo que está ahí, hecho.

   Writer va al final porque es la que nadie se espera.
   ============================================================ */
const PALABRAS = [
  { palabra: 'designer',    donde: 'work.html' },
  { palabra: 'illustrator', donde: 'illustration.html' },
  { palabra: 'writer',      donde: 'writing.html' }
];

const palabra = document.getElementById('palabra');
let cual = 0;

/* El cambio son tres pasos y hay que respetarlos en orden, o se
   ve el salto:

     1. la palabra de ahora sube y se apaga        (.sale)
     2. cuando terminó, se cambia el texto y se la
        manda abajo SIN transición                 (.entra)
     3. se le quita todo y sube sola a su sitio

   El paso 2 es el que no se puede saltear: si se cambiara el
   texto sin moverla abajo primero, la palabra nueva aparecería
   arriba y bajaría, que es al revés de como se lee. */
function cambiaPalabra(){
  if(!palabra) return;

  palabra.classList.add('sale');

  setTimeout(() => {
    cual = (cual + 1) % PALABRAS.length;
    palabra.textContent = PALABRAS[cual].palabra;
    palabra.setAttribute('href', PALABRAS[cual].donde);

    palabra.classList.remove('sale');
    palabra.classList.add('entra');

    /* Dos cuadros de espera. Con uno solo el navegador junta el
       "ponte abajo sin transición" con el "sube" en el mismo
       repintado, y la palabra aparece en su sitio sin moverse. */
    requestAnimationFrame(() => {
      requestAnimationFrame(() => palabra.classList.remove('entra'));
    });
  }, 420);   /* = la transición de .soy__palabra en el CSS */
}

if(palabra && !QUIETO){
  /* 3,2 segundos: lo suficiente para leerla sin que la frase se
     vuelva un cartel parpadeando. */
  setInterval(cambiaPalabra, 3200);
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
