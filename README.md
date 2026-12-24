# pweb_perfil

Portafolio personal de Luis Eduardo Hernández Morales. Es un sitio estático de una sola página, hecho con HTML, CSS y JavaScript, sin dependencias ni compilación.

## Verlo en local

Abre `index.html` en el navegador.

## Agregar un proyecto

Los proyectos están en el arreglo `PROYECTOS` de [`js/data.js`](js/data.js). Copia un bloque y cambia sus datos:

```js
{
  id: 'mi-proyecto',
  titulo: 'Mi proyecto',
  icono: '🚀',                 // un emoji, o un dibujo de js/pixel-icons.js como 'autobus'
  descripcion: 'Qué hace y para quién.',
  categorias: ['web', 'bd'],   // web, movil, compiladores, bd
  tags: ['React', 'PostgreSQL'],
  repo: 'https://github.com/usuario/repo'
}
```

Si el repositorio es privado, usa `privado: true` en lugar de `repo`. Los campos opcionales (`premio`, `rol`, `notaPrivado`) se explican al inicio del archivo. Las tecnologías se editan en el mismo archivo, en `TECNOLOGIAS`.

Con `demo` aparece el botón "Abrir app". Con `imagen` e `imagenAlt` se muestra una captura guardada en `assets/img`.

## Publicar en Netlify

Conecta el repositorio en Netlify y elige la rama `main`. El resto de la configuración está en `netlify.toml`.

Para recibir los mensajes del formulario de contacto, activa la detección de formularios en la sección **Forms** del proyecto y vuelve a publicar. Ahí mismo puedes configurar los avisos por correo.

El sitio también funciona en GitHub Pages, excepto el formulario, que depende de Netlify.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html` | Textos, secciones e íconos monocromáticos |
| `css/styles.css` | Estilos; los colores de cada tema están al inicio |
| `js/data.js` | Proyectos y tecnologías |
| `js/main.js` | Filtros, menú, tema, animaciones y contacto |
| `js/scene.js` | Ciudad en pixel art del hero |
| `js/hero.js` | Personaje animado del hero: llega con su telaraña, se sienta y saca la laptop |
| `js/pixel-icons.js` | Íconos en pixel art de los proyectos |

## Créditos

Íconos: [Devicon](https://devicon.dev) (MIT), [Simple Icons](https://simpleicons.org) (CC0) y [Lucide](https://lucide.dev) (ISC). Tipografía: [Inter](https://rsms.me/inter/) (SIL OFL 1.1).
