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
  icono: '🚀',                 // un emoji, o un símbolo de index.html como 'bus'
  descripcion: 'Qué hace y para quién.',
  categorias: ['web', 'bd'],   // web, movil, compiladores, bd
  tags: ['React', 'PostgreSQL'],
  repo: 'https://github.com/usuario/repo'
}
```

Si el repositorio es privado, usa `privado: true` en lugar de `repo`. Los campos opcionales (`premio`, `rol`, `notaPrivado`) se explican al inicio del archivo. Las tecnologías se editan en el mismo archivo, en `TECNOLOGIAS`.

## Publicar en GitHub Pages

En el repositorio: **Settings → Pages → Deploy from a branch**, rama `main`, carpeta `/ (root)`.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html` | Textos, secciones e íconos monocromáticos |
| `css/styles.css` | Estilos; los colores de cada tema están al inicio |
| `js/data.js` | Proyectos y tecnologías |
| `js/main.js` | Filtros, menú, tema, animaciones y copiar correo |
| `js/web.js` | Telaraña y araña animadas del hero |

## Créditos

Íconos: [Devicon](https://devicon.dev) (MIT), [Simple Icons](https://simpleicons.org) (CC0) y [Lucide](https://lucide.dev) (ISC). Tipografía: [Inter](https://rsms.me/inter/) (SIL OFL 1.1).
