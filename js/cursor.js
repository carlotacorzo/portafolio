/* ============================================================
   LA BOLITA QUE REEMPLAZA AL CURSOR (29/12/2026)
   La hoja de estilo es css/cursor.css, y ahi esta explicado por
   que son dos piezas y no una.

   Aqui esta el movimiento y la unica decision importante de
   este archivo: el `cursor: none` se enciende DESDE AQUI y no
   desde el CSS, para que una pagina sin este archivo cargado no
   se quede sin ningun cursor.
   ============================================================ */
(function () {
  'use strict';

  /* La misma puerta que en el CSS, pero en JavaScript: si es un
     telefono o alguien pidio menos movimiento, este archivo no
     crea nada y no gasta una sola animacion. */
  var puedeHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  var quietud = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!puedeHover || quietud) return;

  var aro = document.createElement('div');
  aro.className = 'bolita';
  aro.setAttribute('aria-hidden', 'true');

  var punto = document.createElement('div');
  punto.className = 'bolita-punto';
  punto.setAttribute('aria-hidden', 'true');

  document.body.appendChild(aro);
  document.body.appendChild(punto);

  /* Recien ahora se esconde la flechita del sistema. Si el
     navegador nunca llego hasta esta linea, el visitante se
     queda con su cursor de siempre. */
  document.documentElement.classList.add('sin-cursor');

  /* Dos pares de coordenadas: donde esta el mouse de verdad
     (destino) y donde va el aro (actual). El aro se acerca al
     destino un 18% en cada cuadro, y ese "no llegar del todo"
     es TODO el efecto: lo que se ve como retraso elegante es
     nada mas esta resta.

     El punto no usa esto. El punto va al destino y punto.

     ⚠️ EL NUMERO ES TUYO, NO MIO.
     Empezo en 0,18 y el 29/12 dijiste "no me encanta el delay".
     Lo subi a 0,38, que es mas del doble de rapido: el aro
     sigue llegando detras, pero ya no se arrastra.

     Y para que no tengas que creerme: en /prueba-cursor hay un
     deslizador. Lo mueves hasta que te guste y esta pagina se
     acuerda de tu numero en TU navegador. Cuando des con el
     bueno dimelo y lo dejo puesto para todo el mundo. */
  var destinoX = 0, destinoY = 0;
  var x = 0, y = 0;

  var SEGUIMIENTO = 0.38;
  try {
    var guardado = parseFloat(localStorage.getItem("bolitaSeguimiento"));
    if (guardado > 0.03 && guardado <= 1) SEGUIMIENTO = guardado;
  } catch (e) { /* navegar en privado tira error aqui; da igual */ }

  var arrancada = false;

  window.addEventListener('mousemove', function (e) {
    destinoX = e.clientX;
    destinoY = e.clientY;

    /* El punto se mueve aqui mismo, en el evento, y no en el
       bucle de animacion: asi no pierde ni un cuadro contra el
       mouse de verdad. */
    punto.style.translate = destinoX + 'px ' + destinoY + 'px';

    if (!arrancada) {
      /* El primer movimiento coloca el aro de golpe donde esta
         el mouse. Sin esto entraria volando desde la esquina
         superior izquierda cada vez que carga una pagina. */
      x = destinoX;
      y = destinoY;
      arrancada = true;
      aro.classList.add('viva');
      punto.classList.add('viva');
    }

    /* QUE LAS HACE CRECER.
       Se pregunta por lo que de verdad se puede tocar, no por
       una lista de clases: asi cualquier enlace nuevo que
       agregues desde el panel funciona sin tocar este archivo. */
    var bajo = document.elementFromPoint(destinoX, destinoY);
    var encima = !!(bajo && bajo.closest && bajo.closest(TOCABLE));

    /* ⚠️ EL COLLAGE DE LA PORTADA NO SE PUEDE PREGUNTAR ASI.

       Ella el 29/12: "cuando es clickeable si se cambia el
       estado pero en las fotos lo quitaste". Era verdad: el aro
       crecia sobre "Work" y no sobre la tableta ni los post-its.

       El motivo es que los dibujos del collage llevan
       `pointer-events: none` a proposito. Son PNG con fondo
       transparente y se pisan entre ellos, asi que si cada uno
       respondiera por su caja rectangular, el polaroid de abajo
       seria inalcanzable desde la esquina vacia del que tiene
       encima. Lo que hay en su lugar es portada.js mirando el
       pixel real bajo el mouse y marcando al ganador con la
       clase `encima`.

       Preguntar `elementFromPoint` ahi devuelve el fondo del
       collage, nunca el dibujo. Asi que en la portada no se
       pregunta: se le hace caso a quien ya lo resolvio bien. */
    if (!encima && document.querySelector('.obj.encima')) encima = true;

    aro.classList.toggle('encima', encima);
    punto.classList.toggle('encima', encima);
  }, { passive: true });

  var TOCABLE = 'a, button, select, summary, input, textarea, label,' +
                '[role="button"], .obj, .galeria figure, .pildora, .boton,' +
                '.tarjeta, .work-card, .filtro-select';

  /* Si el mouse se va de la ventana las dos se apagan, para que
     no quede un circulito pegado en el borde. */
  document.addEventListener('mouseleave', function () {
    aro.classList.remove('viva');
    punto.classList.remove('viva');
  });
  document.addEventListener('mouseenter', function () {
    if (arrancada) {
      aro.classList.add('viva');
      punto.classList.add('viva');
    }
  });

  window.addEventListener('mousedown', function () {
    aro.classList.add('apretada');
    punto.classList.add('apretada');
  }, { passive: true });
  window.addEventListener('mouseup', function () {
    aro.classList.remove('apretada');
    punto.classList.remove('apretada');
  }, { passive: true });

  function cuadro() {
    x += (destinoX - x) * SEGUIMIENTO;
    y += (destinoY - y) * SEGUIMIENTO;

    /* translate y no top/left: translate lo hace la tarjeta de
       video y no obliga al navegador a recalcular la pagina
       entera sesenta veces por segundo. */
    aro.style.translate = Math.round(x * 10) / 10 + 'px ' +
                          Math.round(y * 10) / 10 + 'px';
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);

  /* Lo usa la pagina /prueba-cursor para que el deslizador se
     sienta mientras lo mueves, sin tener que recargar. En el
     resto del sitio nadie la llama. */
  window.bolitaAjusta = function (n) {
    if (n > 0.03 && n <= 1) SEGUIMIENTO = n;
  };
})();
