/* ============================================================
   LA BOLITA QUE SIGUE AL CURSOR (29/12/2026)
   Su hoja de estilo es css/cursor.css, y ahi esta explicado
   por que es un aro y por que no esconde el cursor real.

   Aqui solo esta el movimiento.
   ============================================================ */
(function () {
  'use strict';

  /* La misma puerta que en el CSS, pero en JavaScript: si es un
     telefono o alguien pidio menos movimiento, este archivo no
     crea nada y no gasta una sola animacion. */
  var puedeHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  var quietud = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!puedeHover || quietud) return;

  var bolita = document.createElement('div');
  bolita.className = 'bolita';
  bolita.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bolita);

  /* Dos pares de coordenadas: donde esta el mouse de verdad
     (destino) y donde va la bolita (actual). La bolita se
     acerca al destino un 18% en cada cuadro, y ese "no llegar
     del todo" es TODO el efecto: lo que se ve como retraso
     elegante es nada mas esta resta. */
  var destinoX = 0, destinoY = 0;
  var x = 0, y = 0;
  var SEGUIMIENTO = 0.18;

  var arrancada = false;

  window.addEventListener('mousemove', function (e) {
    destinoX = e.clientX;
    destinoY = e.clientY;

    if (!arrancada) {
      /* El primer movimiento la coloca de golpe donde esta el
         mouse. Sin esto entraria volando desde la esquina
         superior izquierda cada vez que carga una pagina. */
      x = destinoX;
      y = destinoY;
      arrancada = true;
      bolita.classList.add('viva');
    }
  }, { passive: true });

  /* Si el mouse se va de la ventana la bolita se apaga, para
     que no se quede un circulito pegado en el borde. */
  document.addEventListener('mouseleave', function () {
    bolita.classList.remove('viva');
  });
  document.addEventListener('mouseenter', function () {
    if (arrancada) bolita.classList.add('viva');
  });

  window.addEventListener('mousedown', function () {
    bolita.classList.add('apretada');
  }, { passive: true });
  window.addEventListener('mouseup', function () {
    bolita.classList.remove('apretada');
  }, { passive: true });

  /* QUE LA HACE CRECER.
     Se pregunta por lo que de verdad se puede tocar, no por una
     lista de clases: asi cualquier enlace nuevo que agregues
     desde el panel funciona sin tocar este archivo. */
  var TOCABLE = 'a, button, select, summary, input, textarea, label,' +
                '[role="button"], .obj, .galeria figure, .pildora, .boton,' +
                '.tarjeta, .work-card, .filtro-select';

  window.addEventListener('mousemove', function (e) {
    var bajo = document.elementFromPoint(e.clientX, e.clientY);
    var encima = !!(bajo && bajo.closest && bajo.closest(TOCABLE));
    bolita.classList.toggle('encima', encima);
  }, { passive: true });

  function cuadro() {
    x += (destinoX - x) * SEGUIMIENTO;
    y += (destinoY - y) * SEGUIMIENTO;

    /* translate y no top/left: translate lo hace la tarjeta de
       video y no obliga al navegador a recalcular la pagina
       entera sesenta veces por segundo. */
    bolita.style.translate = Math.round(x * 10) / 10 + 'px ' +
                             Math.round(y * 10) / 10 + 'px';
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);
})();
