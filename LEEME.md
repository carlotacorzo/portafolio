# Portafolio de Carlota Corzo

Sitio en HTML, CSS y un poco de JavaScript. Sin instalar nada, sin terminal.

---

## 1. Lo primero que tienes que saber

> ### Para agregar o editar un proyecto o una entrada, **no se tocan estos archivos**. Se usa el panel: `tusitio.com/admin`

Los proyectos y las entradas de Writing ya no están escritos dentro del HTML. Viven en `datos/`, y el panel es lo que los edita.

Este archivo es para cuando quieras tocar el **diseño**, no el contenido.

---

## 2. Qué es cada archivo

| Archivo | Qué es | ¿Lo tocas? |
|---|---|---|
| `datos/proyectos.json` | Tus proyectos | **Solo existe en GitHub.** Usa el panel |
| `datos/writing.json` | Tus entradas | **Solo existe en GitHub.** Usa el panel |
| `imagenes/` | Las fotos | El panel las sube aquí solo |
| `css/estilos.css` | Cómo se ve todo el sitio | Sí, si quieres cambiar el diseño |
| `js/sitio.js` | Lee los datos y arma las páginas | No hace falta |
| `index.html` | La portada | Solo para cambiar sus textos fijos |
| `work.html` | El listado. La grilla la arma el JavaScript | Casi nunca |
| `proyecto.html` | **Sirve para todos los proyectos.** Cuál se muestra lo decide la dirección | No |
| `about.html` · `contact.html` | Textos fijos | Sí, para cambiar lo que dicen |
| `writing.html` | La lista. La arma el JavaScript | Casi nunca |
| `admin/config.yml` | Qué campos tiene el panel | Solo si quieres un campo nuevo |
| `_headers` | Las reglas de seguridad que Netlify le manda al navegador | No |
| `robots.txt` · `sitemap.xml` | Qué pueden mirar los buscadores | No |
| `js/marked.min.js` | Convierte el Markdown de Writing a HTML | No |

---

## 3. Los dos números que controlan todo el diseño

Están arriba del todo en `css/estilos.css`:

```css
html { font-size: 12.8px; }   /* el tamaño de TODO el sitio */
--margen: 200px;              /* el aire a los lados */
```

**El primero cambia todo junto** sin deformar nada: textos, círculo, carrusel, separaciones, botón. 16 sería el tamaño de tu Figma; 12.8 es el 80%, que es el que elegiste.

Los colores están justo debajo, en el bloque de variables. Cambias el rosa ahí y cambia en las cinco páginas.

---

## 4. Para ver cambios en tu computadora

⚠️ **Ya no sirve el doble clic.** El sitio ahora lee archivos de datos, y los navegadores no dejan que una página abierta desde el disco lea otros archivos del disco, por seguridad.

**Qué hacer:** instala la extensión **Live Server** en Visual Studio Code. Clic derecho sobre `index.html`, "Open with Live Server", y listo. Además se recarga sola cada vez que guardas.

Publicado en Netlify funciona siempre, sin nada de esto.

---

## 5. Cómo se publica un cambio

**Si editaste contenido desde el panel:** ya está. El panel guarda en GitHub y Netlify lo publica solo, en un minuto.

**Si editaste el diseño en tu computadora:** subes la carpeta entera a GitHub. Netlify la ve y publica.

### Por qué puedes subir la carpeta entera sin pensarlo

Porque en tu computadora **ya no está la carpeta `datos/`**. Se borró a propósito.

Esos dos archivos los escribe el panel, en GitHub. Cada vez que agregas un proyecto o cambias una descripción, la versión de GitHub se adelanta y la de tu computadora queda vieja. Si subieras la carpeta entera con una copia vieja adentro, **pisarías tu propio trabajo sin darte cuenta**: los proyectos saldrían como cuadros grises.

Ya pasó una vez. Por eso ahora esos archivos no existen de este lado: no se puede subir lo que no está.

> **Efecto secundario:** el sitio no corre en tu computadora sin esos archivos. Si alguna vez hace falta probarlo local, se bajan de GitHub primero. Es un minuto.

**Lo mismo con `imagenes/`:** las fotos que subas desde el panel van a parar a GitHub, no a tu computadora. Subir la carpeta no las borra (GitHub solo agrega y reemplaza lo que le mandas), pero tampoco las tienes aquí.
---

## 6. Las reglas de las imágenes

- **2000 píxeles** de ancho máximo
- **Menos de 500 KB** cada una
- **JPG al 80%** de calidad
- Nombres en **minúsculas, sin tildes, sin espacios**: `skinbro-packaging-01.jpg`
- **Los videos no van aquí.** Se suben a Vimeo y se incrustan

El detalle de por qué está en el vault, en *Cómo preparar las imágenes para la web*.

---

## 7. Pendientes

- [ ] Las imágenes de los proyectos (faltan las portadas de Bad Bunny y MatchaRoom, se suben desde el panel)
- [x] La ilustración del círculo de la portada
- [x] La foto del About (es la misma de la portada)
- [x] Los enlaces de Behance y LinkedIn del pie
- [ ] El correo de Contact
- [ ] Los años y las descripciones de los proyectos, desde el panel
- [ ] Los tres textos de Writing
- [x] El favicon y el ícono de la pantalla de inicio
- [ ] **`imagenes/og.jpg`**, la imagen que sale al pegar tu enlace en LinkedIn o WhatsApp. 1200×630


## Dónde vive el sitio (28/12/2026)

Está en dos sitios a la vez, a propósito, mientras dura la mudanza:

- **Netlify**, `carlotacorzo.netlify.app`. El de siempre. Sigue
  encendido y es el que publica de verdad por ahora.
- **Cloudflare**, `portafolio.carlota-belen-30.workers.dev`. El
  nuevo. Mismo repositorio, así que se actualiza solo con cada
  subida a GitHub.

Netlify no se apaga hasta que el panel de Cloudflare deje entrar
y guardar. Hasta entonces hay dos paneles y manda el de Netlify.

### Por qué hay un worker.js

Los dos porteros del panel (`functions/api/`) estaban escritos
para Cloudflare Pages, que ya no se puede crear. En Workers hace
falta un archivo de entrada que diga qué dirección va a dónde:
eso es `worker.js`. La lógica de los porteros no cambió.
