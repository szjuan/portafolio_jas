# JAS. | Portafolio de ingeniería

Portafolio en español para presentar proyectos de ingeniería mecánica, mecatrónica, electrónica, energías renovables y control. Inicio, Proyectos, Habilidades y Contacto ocupan cuatro pantallas que se recorren con desplazamiento vertical o desde el menú superior. El navegador ajusta el desplazamiento al inicio de cada sección y permite recorrer el contenido que supera la altura de la pantalla. Funciona con HTML5, CSS3, JavaScript Vanilla e ilustraciones SVG locales.

## Vista local

Desde la raíz del repositorio, ejecuta:

```bash
python3 -m http.server 8000
```

Abre [http://localhost:8000](http://localhost:8000). El servidor local permite cargar los módulos de JavaScript y comprobar la disponibilidad de la hoja de vida.

## Organización

| Ruta | Contenido |
| --- | --- |
| `index.html` | Inicio, proyectos, habilidades, contacto y metadatos SEO y Open Graph |
| `css/variables.css` | Paleta, tipografías, bordes y medidas globales |
| `css/main.css` | Navegación, presentación, secciones y pie de página |
| `css/showroom.css` y `css/responsive.css` | Galerías, visor de imágenes y diseño adaptable |
| `js/config.js` | Perfil, contacto, proyectos, ventanas y habilidades |
| `js/main.js` | Montaje de la página y navegación entre secciones |
| `js/showroom.js` y `js/lightbox.js` | Componentes de galerías y visor ampliable |
| `assets/images/placeholders/` | Ilustraciones provisionales identificadas en la interfaz |
| `favicon.svg` | Icono JAS. |

## Personalizar el perfil y el contacto

- Edita `profile.name`, `focus`, `description`, `university` e `interests` en `js/config.js`. El nombre se muestra en el encabezado y en Inicio. Actualiza también el nombre de respaldo y los títulos de la página en `index.html`.
- Guarda tu retrato en `assets/images/profile/` y cambia `profile.portrait.src`, `alt` y `caption`. Utiliza un texto alternativo breve que identifique a la persona.
- Configura `profile.contact.email` con la dirección de correo y `linkedin` y `github` con sus URL completas. Los campos vacíos se omiten.
- Para publicar la hoja de vida, guarda el PDF en `assets/documents/resume.pdf` y configura `profile.contact.resume` con `'./assets/documents/resume.pdf'`. El botón se muestra cuando el servidor confirma que el PDF está disponible.
- Para cambiar los colores, edita las variables de `css/variables.css`. Actualiza en `index.html` el título, la descripción y los metadatos Open Graph si cambia la presentación. Puedes añadir allí `og:url` y `og:image` con URL absolutas una vez publicada la página.

## Editar las galerías

La página muestra un proyecto y un grupo de habilidades a la vez. Para cambiar de proyecto o de grupo, usa las flechas o los puntos junto al encabezado de la sección. Dentro del proyecto, los controles inferiores cambian de ventana. Dentro del grupo de habilidades, las flechas junto al nombre del grupo recorren las tarjetas. También puedes usar gestos táctiles, el trackpad o, con el foco en la galería, las teclas Izquierda, Derecha, Inicio y Fin. Las imágenes se amplían al seleccionarlas y el visor se cierra con Escape, el botón de cierre o al pulsar el fondo.

### Proyectos y ventanas

1. Para añadir un proyecto, copia un elemento de `projects` en `js/config.js` y asigna un `id` único. Completa el título, la categoría y las ventanas. Conserva la vista general al principio.
2. Para añadir una ventana, incorpora un objeto al arreglo `slides` del proyecto. Puedes usar `hidden: true` para ocultarla hasta que el material esté disponible.
3. Para incluir tu contribución, parámetros o resultados confirmados, añade esos campos a `facts`. Usa `technologies` para la lista de tecnologías y `status` para el estado del proyecto.

```js
{
  label: 'Pruebas de funcionamiento',
  description: 'Descripción breve de la prueba realizada.',
  media: {
    src: './assets/images/projects/cycloidal-reducer/prueba.webp',
    alt: 'Vista del prototipo en el banco de pruebas',
  },
  links: [
    {
      label: 'Descargar informe',
      href: './assets/documents/informe.pdf',
      download: true,
    },
  ],
}
```

Añade esos enlaces cuando sus archivos estén en el repositorio. Las fotos y capturas pueden ser JPG, PNG, WebP o SVG. Para reemplazar una ilustración, apunta `media.src` al archivo real, actualiza `alt` y omite `provisional`. Las rutas se resuelven desde `index.html`.

Para mostrar un video, guarda el MP4 en `assets/videos/` y configura `media` con `type: 'video'`, `src` y `alt`. Puedes incluir una imagen `poster` y subtítulos WebVTT en `captions`. Los PDF y los repositorios se enlazan en `links`.

### Habilidades técnicas

Añade una tarjeta al arreglo `cards` del grupo correspondiente en `skillGroups`. Cada tarjeta sigue el formato `[nombre, herramienta, recurso, descripciónOpcional]`. Guarda las capturas propias en `assets/images/skills/` y sus subcarpetas. Cada recurso de imagen utiliza los mismos campos `src` y `alt` que las galerías de proyectos.

## Publicar y actualizar en GitHub Pages

Cuando decidas publicar, sube los archivos a la rama `main`. En GitHub, abre **Settings → Pages**, selecciona **Deploy from a branch**, elige `main` y `/(root)` y guarda. La URL del proyecto tendrá la forma `https://usuario.github.io/portafolio_jas/`.

Después de editar y comprobar la página localmente, agrega los archivos que quieres publicar, crea un commit y sube los cambios:

```bash
git add index.html css js assets favicon.svg README.md .gitignore
git commit -m "Actualiza el portafolio de ingeniería"
git push origin main
```
