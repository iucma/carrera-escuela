# Sitio web oficial IUCMA Cintalapa

## Abrirlo en tu computadora
Abre la carpeta en VS Code > clic derecho en `index.html` > "Open with Live Server".
(No abrir con doble clic: los avisos se cargan con `fetch` y necesitan servidor.)

## Estructura
- `index.html` textos y secciones (comentado)
- `css/styles.css` colores (sección 1) y diseño
- `js/main.js` menú, tema, carrusel de avisos (MAX_AVISOS e INTERVALO), formulario
- `data/noticias.json` los avisos (lo edita el panel)
- `admin/` panel para la directora (Decap CMS)
- `img/` logo, favicon, `img/noticias/` imágenes de avisos

## Panel de avisos para personal sin conocimientos técnicos
Entran a `tusitio.com/admin`, inician sesión y ven una lista: Agregar aviso (título, fecha, texto, imagen),
editar, borrar, o apagar "Publicada" para ocultarlo sin borrarlo. Al pulsar Publicar, el sitio se actualiza solo.

### Configuración inicial (la haces tú una vez)
1. Sube esta carpeta a un repositorio de GitHub y publícalo con Netlify, Cloudflare Pages o GitHub Pages.
2. En `admin/config.yml` cambia `repo: TU-USUARIO/iucma-web` y borra `local_backend: true`.
3. Configura el inicio de sesión con GitHub según la guía de Decap CMS (https://decapcms.org/docs/backends-overview/)
   y da a la directora/administrativo acceso al repositorio.
4. Prueba local antes: `npx decap-server` y abre `http://127.0.0.1:5500/admin/`.

## Alternativa sin panel
Editar `data/noticias.json` a mano y poner la imagen en `img/noticias/`.

## Pendientes por confirmar
Duración de licenciaturas, requisitos, misión/visión/valores, correo institucional.
