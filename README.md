# TechNova — Sitio web corporativo

Aplicación web desarrollada de forma **colaborativa** con Git y GitHub como
práctica del 3er parcial de Desarrollo Web Integral. El proyecto se organiza en
**tres módulos**, uno por integrante.

## Equipo y módulos

| Integrante | Módulo | Responsabilidades |
|---|---|---|
| **José Jamín García García** (líder / admin) | Núcleo del sistema | Login, sesión y roles, navbar, sistema de diseño, utilidades de interfaz, página Inicio |
| **Jorge Israel Aguilera Rueda** (apoyo técnico) | Datos y APIs | Página Países (REST Countries), página Clima (Open-Meteo), helper de API |
| **Lizet Del Carmen Martínez Vera** | Contenido corporativo | Nosotros, Galería, Servicios/Productos (CRUD) |

La página de **Contacto** se trabajó entre Jamín y Lizet para generar y resolver
el conflicto de la Fase 5.

## Estructura

```
technova-web/
├── index.html          Login                          (Jamín)
├── inicio.html         Inicio + menú principal        (Jamín)
├── nosotros.html       Nosotros                       (Lizet)
├── galeria.html        Galería                        (Lizet)
├── productos.html      Servicios/Productos (CRUD)     (Lizet)
├── paises.html         Explorador de países (API)     (Isra)
├── clima.html          Clima (API)                    (Isra)
├── juego.html          Memorama (API) · extra         (Isra)
├── contacto.html       Contacto (conflicto Fase 5)    (Jamín + Lizet)
├── css/
│   └── styles.css      Sistema de diseño              (Jamín)
├── img/                Ilustraciones SVG propias      (Jamín)
├── js/
│   ├── auth.js         Sesión, roles, navbar, tema    (Jamín)
│   ├── ui.js           Utilidades de interfaz         (Jamín)
│   ├── api.js          Helper de APIs                 (Isra)
│   ├── paises.js       Lógica del explorador          (Isra)
│   ├── clima.js        Lógica del clima               (Isra)
│   ├── juego.js        Lógica del memorama            (Isra)
│   ├── storage.js      Helper de localStorage         (Lizet)
│   ├── productos.js    CRUD de productos              (Lizet)
│   └── contacto.js     Formulario de contacto         (Jamín + Lizet)
├── .gitattributes      Fines de línea normalizados
├── fase5/              Versiones para el conflicto (borrar al publicar)
└── docs/
    ├── reporte-evidencias.md
    ├── evidencia-conflicto.md
    └── plan-de-commits.md
```

## Cómo ejecutarlo

No requiere instalación. Para que las APIs respondan conviene abrirlo desde un
servidor local en lugar de doble clic al archivo:

```bash
# con Python
python -m http.server 5500
# o con Node
npx serve .
```

Luego abre `http://localhost:5500/index.html`.

### Cuentas de prueba

| Rol | Usuario | Contraseña |
|---|---|---|
| Administrador | `admin` | `admin123` |
| Invitado | `usuario` | `usuario123` |

> El login es **simulado** (no hay autenticación real): las credenciales viven en
> el navegador vía `localStorage`. El rol admin habilita el CRUD de productos.

## APIs utilizadas

La práctica permite usar **solo una** de las APIs de ejemplo del documento; la
otra debe ser investigada por el equipo.

| API | Uso | Origen |
|---|---|---|
| **Open-Meteo** — geocoding + forecast | Página Clima | De ejemplo en el documento |
| **REST Countries v3.1** | Página Países | **Investigada por el equipo** |
| **Deck of Cards** | Memorama (página extra) | Investigada por el equipo |

Ninguna requiere llave de acceso y todas permiten CORS. La práctica pide dos
APIs; el memorama es una página adicional.

**REST Countries** se consume en dos pasos, igual que Open-Meteo:

1. `/v3.1/all?fields=…` — lista ligera, solo los campos que se muestran en la
   rejilla, para no descargar el catálogo completo.
2. `/v3.1/alpha/{código}` — detalle del país cuando el usuario abre una tarjeta.
   La respuesta se guarda en caché en memoria para no repetir la petición.

### Respaldo cuando la API se cae

restcountries.com se cae de vez en cuando y, cuando responde con error, no envía
la cabecera `Access-Control-Allow-Origin`: el navegador lo reporta como
*blocked by CORS policy* y la página se queda vacía.

Por eso la carga tiene una segunda fuente: el mismo conjunto de datos publicado
en GitHub (`mledoze/countries`, que es de donde vive la propia API). Las dos
respuestas se normalizan a la misma forma, y junto al conteo se indica cuál
respondió. Las banderas se piden a `flagcdn.com` como `<img>` (no necesitan
CORS) y, si tampoco cargaran, se muestra el emoji de la bandera.

Las dos páginas de API están **integradas**: desde el detalle de un país se
puede abrir `clima.html?ciudad=…` con la capital ya cargada.

## Sistema de diseño

- **Paleta:** tinta violeta, rosa mexicano, jacaranda, ámbar y jade, sobre un
  lienzo claro (o oscuro, según el tema).
- **Tipografías:** Bricolage Grotesque (títulos), Instrument Sans (texto),
  IBM Plex Mono (datos, etiquetas y cifras).
- **Tema claro / oscuro** con botón en el navbar, guardado en `localStorage` y
  respetando la preferencia del sistema la primera vez.
- **Responsive** con `clamp()` y rejillas fluidas; cajón lateral de navegación
  en pantallas menores a 880 px.
- **Accesibilidad:** foco visible, `aria-*` en los controles, textos alternativos
  y `prefers-reduced-motion` respetado.

Todas las clases del CSS anterior se conservaron, así que las páginas de Isra y
Lizet heredan el rediseño sin editar su HTML.

### Memorama (Deck of Cards)

Las cartas no están escritas en el código: la baraja vive en el servidor de la
API y se usan tres endpoints — crear y barajar el mazo, repartir cartas y volver
a barajar cuando se agota. El identificador del mazo se guarda en el navegador,
así que al recargar se sigue jugando con la misma baraja.

Igual que en la página de países, hay respaldo: si la API no responde entra una
baraja local en SVG y el juego continúa. El reverso de las cartas siempre es
local, para que combine con la paleta del sitio.

### Imágenes

No se usan fotos de relleno aleatorias. Las ilustraciones de `img/` son SVG
propios, hechos con la paleta de la marca, y cada una corresponde a lo que dice
su etiqueta: la tarjeta de *Seguridad informática* muestra un escudo, la de
*Aplicaciones móviles* un teléfono, y así. Al ser locales cargan al instante, no
dependen de ningún servicio externo y no hay problema de licencias.

## Tecnologías

HTML5, CSS3 (variables, rejillas y escala fluida) y JavaScript puro, sin
frameworks ni dependencias.
