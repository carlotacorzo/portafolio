# El portero del panel

Esta carpeta existe por un solo motivo: **que puedas entrar a `/admin`
cuando el sitio ya no esté en Netlify.**

Hoy Netlify te pone un intermediario gratis y por eso nunca lo viste. En
Cloudflare no existe, así que está aquí.

No tienes que tocar ni una línea de estos archivos.

## Qué hace cada uno

| | |
|---|---|
| `api/auth.js` | te manda a GitHub a dar permiso |
| `api/callback.js` | recibe la respuesta y le pasa la llave al panel |

## Los cinco pasos, cuando llegue el momento

**1. En GitHub**, arriba a la derecha: Settings → Developer settings →
OAuth Apps → New OAuth App.

**2. Lo llenas así**, cambiando la dirección por la tuya:

| Campo | Qué poner |
|---|---|
| Application name | `Panel del portafolio` |
| Homepage URL | `https://TU-DIRECCION` |
| Authorization callback URL | `https://TU-DIRECCION/api/callback` |

El tercero tiene que coincidir **exactamente**, con `https` y sin barra
al final. Es el error más común y GitHub te lo dice con un mensaje que
no se entiende.

**3. Te da dos datos.** El *Client ID* se ve siempre. El *Client Secret*
hay que pedirlo con "Generate a new client secret" y **se ve una sola
vez**: si cierras la pestaña, se genera otro y ya.

**4. En Cloudflare**, en tu proyecto: Settings → Variables and Secrets.
Agregas dos, las dos marcadas como **Secret**, no como Text:

```
GITHUB_CLIENT_ID       el primero
GITHUB_CLIENT_SECRET   el segundo
```

Los nombres van tal cual, en mayúsculas. Si los escribes distinto, el
panel contesta "Falta GITHUB_CLIENT_ID" y ya sabes qué pasó.

**5. En `admin/config.yml`** quitas los `#` de las dos últimas líneas del
bloque `backend` y pones tu dirección.

Ese paso va **al final**, cuando el sitio ya esté en Cloudflare. Si lo
haces antes, dejas de poder entrar al panel que sí funciona.

## Si algo falla

| Lo que ves | Lo que pasó |
|---|---|
| "Falta GITHUB_CLIENT_ID" | la variable no está en Cloudflare o está mal escrita |
| "La sesión no coincide" | tardaste más de 10 minutos, o abriste el panel en dos pestañas |
| "El código ya se usó" | recargaste la ventana de GitHub; cierra y entra de nuevo |
| Se queda cargando sin decir nada | la `Authorization callback URL` de GitHub no coincide con tu dirección |

## Probado el 28/12/2026

Los dos archivos compilan, y el saludo con el panel se probó con los
cuatro casos: entrada correcta, sesión que no coincide, GitHub que
rechaza, y **otra web intentando quedarse con la llave, que no la
recibe**.

Lo que no se pudo probar sin claves de verdad: el cambio del código por
el token contra el GitHub real. Eso se ve en el paso 5.
