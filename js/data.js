/*
 * Contenido editable del portafolio.
 *
 * Para agregar un proyecto, copia un bloque de PROYECTOS y cambia sus datos:
 *   id           texto único, sin espacios ni acentos (sirve para enlazar la tarjeta: #proyecto-<id>)
 *   titulo       nombre del proyecto
 *   icono        nombre de un símbolo de index.html sin el prefijo "i-" (por ejemplo "bus"), o un emoji
 *   descripcion  una o dos frases
 *   categorias   una o más claves de CATEGORIAS
 *   tags         tecnologías que se muestran como etiquetas
 *   premio       (opcional) reconocimiento destacado
 *   rol          (opcional) tu papel en el proyecto
 *   repo         (opcional) URL del repositorio; muestra el botón "Ver repositorio"
 *   demo         (opcional) URL de la app publicada; muestra el botón "Abrir app"
 *   imagen       (opcional) captura en assets/img; la tarjeta ocupa todo el ancho
 *   imagenAlt    descripción de la captura para lectores de pantalla (obligatoria si hay imagen)
 *   privado      (opcional) true muestra el candado en lugar del botón
 *   notaPrivado  (opcional) motivo, por ejemplo "uso interno"
 */
const CATEGORIAS = [
  { clave: 'todos', nombre: 'Todos' },
  { clave: 'web', nombre: 'Web' },
  { clave: 'movil', nombre: 'Móvil' },
  { clave: 'compiladores', nombre: 'Compiladores' },
  { clave: 'bd', nombre: 'Bases de Datos' }
];

const PROYECTOS = [
  {
    id: 'sigriv',
    titulo: 'SIGRIV',
    icono: 'route',
    descripcion: 'Sistema Gestor de Reportes de Infraestructura Vial. Plataforma de mapeo y gestión geoespacial de reportes urbanos.',
    categorias: ['web', 'bd'],
    tags: ['FastAPI', 'PostGIS', 'React', 'Mapbox'],
    premio: '1er Lugar Regional Hackatec 2026',
    rol: 'Enlace técnico entre los equipos de desarrollo y documentación.',
    repo: 'https://github.com/Wharf-Code-Solutions/HackatecRegional',
    demo: 'https://hackatec-regional.vercel.app/',
    imagen: 'sigriv.webp',
    imagenAlt: 'Mapa de Veracruz en SIGRIV con un marcador para ubicar el problema y el botón Generar Reporte'
  },
  {
    id: 'centinela',
    titulo: 'CENTINELA',
    icono: 'droplets',
    descripcion: 'Plataforma de bajo costo para monitorear riesgos de contaminación del agua y derrumbes en escuelas rurales de Puebla (cuenca del Alto Atoyac).',
    categorias: ['web'],
    tags: ['React', 'Monitoreo Ambiental', 'Alertas'],
    premio: 'Etapa nacional de Hackatec 2026',
    repo: 'https://github.com/Wharf-Code-Solutions/HackatecNacional',
    demo: 'https://hackatec-nacional.vercel.app/',
    imagen: 'centinela.webp',
    imagenAlt: 'Panel de alertas de CENTINELA con el mapa de estaciones y sus últimas lecturas de agua y ladera'
  },
  {
    id: 'sia-becas',
    titulo: 'SIA-Becas',
    icono: 'file-check-2',
    descripcion: 'Validación automatizada de documentos de becas con OCR.',
    categorias: ['web', 'bd'],
    tags: ['Python', 'FastAPI', 'PostgreSQL', 'OCR'],
    premio: '1er Lugar Local Hackatec 2026',
    rol: 'Diseño y modelado de la base de datos.'
  },
  {
    id: 'heroa',
    titulo: 'Heroa',
    icono: 'book-open-text',
    descripcion: 'Lenguaje de programación pedagógico con sintaxis en español, con gramáticas BNF y análisis léxico/sintáctico, para enseñar POO.',
    categorias: ['compiladores'],
    tags: ['Java', 'JavaCC', 'JJTree', 'BNF'],
    repo: 'https://github.com/LuisHdz089/Heroa'
  },
  {
    id: 'jercompiler',
    titulo: 'JERCompiler',
    icono: 'braces',
    descripcion: 'Diseño y construcción de un compilador con análisis léxico, sintáctico y semántico.',
    categorias: ['compiladores'],
    tags: ['Compiladores', 'Lenguajes Formales'],
    repo: 'https://github.com/manuelgmztorres/JERCompiler'
  },
  {
    id: 'proyectonomina',
    titulo: 'ProyectoNomina',
    icono: 'banknote',
    descripcion: 'Backend corporativo de nómina con procedimientos almacenados y auditoría automatizada.',
    categorias: ['bd'],
    tags: ['SQL', 'MySQL', 'Stored Procedures', 'Triggers'],
    repo: 'https://github.com/LuisHdz089/ProyectoNomina'
  },
  {
    id: 'agroregister',
    titulo: 'AgroRegister',
    icono: 'tag',
    descripcion: 'App móvil offline para el control de ganado: inventario con arete SINIIGA, movimientos, vacunas e incidencias, avisos, padrón en Excel y certificado de movilización en PDF. Android, iOS y web.',
    categorias: ['movil', 'web'],
    tags: ['Flutter', 'Dart', 'SQLite', 'Kotlin'],
    repo: 'https://github.com/LuisHdz089/AgroRegister'
  },
  {
    id: 'sgcc-vw',
    titulo: 'SGCC VW',
    icono: 'package',
    descripcion: 'Sistema de Gestión y Control de Cajas para Volkswagen Veracruz: escaneo de códigos de barras, lista diaria, reporte PDF e historial.',
    categorias: ['movil'],
    tags: ['Flutter', 'Dart', 'SQLite', 'PDF'],
    privado: true,
    notaPrivado: 'uso interno'
  },
  {
    id: 'rutas-ulua',
    titulo: 'Rutas Ulúa (UluaTracker)',
    icono: 'bus',
    descripcion: 'App Android con ubicación en tiempo real y tiempo estimado de llegada de los autobuses urbanos de Veracruz en 69 rutas, avisos de retrasos y alerta de llegada 3 min antes.',
    categorias: ['movil'],
    tags: ['Kotlin', 'Jetpack Compose', 'MapLibre', 'Firebase', 'Python'],
    privado: true,
    notaPrivado: 'proyecto en equipo'
  }
];

/*
 * Cada tecnología es [nombre, ícono]. El ícono puede ser:
 *   'python'      archivo a color: assets/icons/python.svg
 *   '#database'   símbolo monocromático de index.html (id="i-database")
 * Si el nombre coincide con un tag de PROYECTOS, la etiqueta muestra en cuántos proyectos se usó y los enlaza.
 */
const TECNOLOGIAS = [
  {
    grupo: 'Lenguajes',
    items: [
      ['Python', 'python'], ['Java', 'java'], ['C', 'c'], ['C++', 'cplusplus'], ['SQL', '#database'],
      ['JavaScript', 'javascript'], ['TypeScript', 'typescript'], ['Kotlin', 'kotlin'], ['Dart', 'dart'],
      ['PHP', 'php'], ['HTML', 'html'], ['CSS', 'css']
    ]
  },
  {
    grupo: 'Backend, Frontend y Móvil',
    items: [
      ['FastAPI', 'fastapi'], ['Node.js', 'nodejs'], ['Express', '#express'], ['Angular', 'angular'],
      ['React', 'react'], ['Bootstrap', 'bootstrap'], ['Flutter', 'flutter'], ['Jetpack Compose', 'jetpackcompose']
    ]
  },
  {
    grupo: 'Bases de Datos',
    items: [
      ['PostgreSQL', 'postgresql'], ['MySQL', '#mysql'], ['SQL Server', 'sqlserver'],
      ['SQLite', 'sqlite'], ['Firebase', 'firebase']
    ]
  },
  {
    grupo: 'Visión, Datos y ML',
    items: [
      ['OpenCV', 'opencv'], ['OCR', '#scan-text'], ['PyZbar', '#scan-barcode'],
      ['Scikit-learn', 'scikitlearn'], ['Pandas', '#pandas'], ['NumPy', 'numpy']
    ]
  },
  {
    grupo: 'Editores y Notebooks',
    items: [
      ['VS Code', 'vscode'], ['IntelliJ IDEA', 'intellij'], ['PyCharm', 'pycharm'], ['Zed', '#zed'],
      ['Jupyter', 'jupyter'], ['Google Colab', '#googlecolab']
    ]
  },
  {
    grupo: 'Gestores de Bases de Datos',
    items: [
      ['Navicat', '#table-2'], ['DataGrip', 'datagrip'], ['DBeaver', 'dbeaver'],
      ['pgAdmin', 'postgresql'], ['MySQL Workbench', '#mysql']
    ]
  },
  {
    grupo: 'Herramientas',
    items: [
      ['Git', 'git'], ['GitHub', '#github'], ['Postman', 'postman'], ['npm', '#npm'], ['XAMPP', '#xampp'],
      ['Netlify', '#netlify'], ['Jira', 'jira'], ['Slack', 'slack']
    ]
  },
  {
    grupo: 'Desarrollo con IA',
    items: [
      ['Claude', '#claude'], ['Antigravity', '#orbit'], ['Codex', '#openai'], ['Stitch', '#pen-tool']
    ]
  },
  {
    grupo: 'Habilidades personales',
    items: [
      ['Trabajo en equipo', '#users'], ['Enseñanza y mentoría', '#graduation-cap'], ['Documentación técnica', '#file-text']
    ]
  }
];
