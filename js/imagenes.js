/* ============================================================
   UN FRENO PARA QUIEN SE LLEVA TUS IMÁGENES SIN PENSAR

   Qué hace: sobre tus imágenes, apaga el menú del clic derecho
   y el arrastrar-para-guardar.

   ⚠️ QUÉ NO HACE, PARA QUE NO TE CONFÍES

   Esto NO impide que te bajen una imagen. Quien abra las
   herramientas del navegador (F12), mire el código de la página
   o simplemente haga una captura de pantalla, se la lleva igual.
   Y se la lleva al tamaño original, que en tus archivos de
   dg305 son 4500 x 4500 px.

   Lo único que frena es al descuidado: al que iba a guardarse
   tu dibujo sin pensarlo porque estaba a un clic.

   Lo hablamos el 28/12/2026. La protección de verdad sería
   publicar copias más chicas y guardarte los originales, y
   decidiste no tocar tus imágenes. Queda anotado para que si
   algún día cambias de idea, sepas que la opción existe.

   Fuera del alcance a propósito: el texto se puede seguir
   seleccionando y copiando con normalidad, y los enlaces siguen
   teniendo su menú. Romper eso molesta a todo el mundo y no
   protege nada.
   ============================================================ */

(function () {
  'use strict';

  /* ¿El clic cayó sobre una imagen tuya? Se mira el elemento y
     sus padres, porque en la grilla la imagen va dentro de un
     botón y el clic puede llegar al marco. */
  function esImagenTuya(destino) {
    if (!destino || !destino.closest) return false;
    return !!destino.closest('img, picture, .ilustracion, .ilustracion-marco, .visor-imagen, .obj');
  }

  document.addEventListener('contextmenu', function (e) {
    if (esImagenTuya(e.target)) e.preventDefault();
  });

  document.addEventListener('dragstart', function (e) {
    if (esImagenTuya(e.target)) e.preventDefault();
  });
})();
