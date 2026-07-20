# TechNova — Sitio web corporativo

Aplicación web desarrollada de forma **colaborativa** con Git y GitHub como
práctica del 3er parcial de Desarrollo Web Integral. El proyecto se organiza en
**tres módulos**, uno por integrante.

## Equipo y módulos

| Integrante | Módulo | Responsabilidades |
|---|---|---|
| **José Jamín García García** (líder / admin) | Núcleo del sistema | Login, sesión y roles, navbar, sistema de diseño base, página Inicio |
| **Jorge Israel Aguilera Rueda** (apoyo técnico) | Datos y APIs | Página Usuarios (JSONPlaceholder), página Clima (Open-Meteo), helper de API |
| **Lizet Del Carmen Martínez Vera** | Contenido corporativo | Nosotros, Galería, Servicios/Productos (CRUD) |

La página de **Contacto** se trabajó entre Jamín y Lizet para generar y resolver
el conflicto de la Fase 5.

## Estructura

```
technova-web/
├── index.html          Login                      (Jamín)
├── inicio.html         Inicio + menú principal     (Jamín)
├── nosotros.html       Nosotros                    (Lizet)
├── galeria.html        Galería                     (Lizet)
├── productos.html      Servicios/Productos (CRUD)  (Lizet)
├── usuarios.html       Usuarios (API)              (Isra)
├── clima.html          Clima (API)                 (Isra)
├── contacto.html       Contacto (conflicto)        (Jamín + Lizet)
├── css/
│   └── styles.css      Sistema de diseño base      (Jamín)
├── js/
│   ├── auth.js         Login, sesión, navbar       (Jamín)
│   ├── api.js          Helper de APIs              (Isra)
│   ├── usuarios.js     Lógica de usuarios          (Isra)
│   ├── clima.js        Lógica de clima             (Isra)
│   ├── storage.js      Helper de localStorage      (Lizet)
│   ├── productos.js    CRUD de productos           (Lizet)
│   └── contacto.js     Formulario de contacto      (Jamín + Lizet)
└── docs/
    ├── reporte-evidencias.md
    └── evidencia-conflicto.md
```

## Cómo ejecutarlo

No requiere servidor ni instalación. Basta abrir `index.html` en el navegador.
Para el despliegue en línea se usa **GitHub Pages** (ver reporte de evidencias).

### Cuentas de prueba
| Rol | Usuario | Contraseña |
|---|---|---|
| Administrador | `admin` | `admin123` |
| Invitado | `usuario` | `usuario123` |

> El login es **simulado** (no hay autenticación real): las credenciales viven en
> el navegador vía `localStorage`. El rol admin habilita el CRUD de productos.

## APIs utilizadas
- **JSONPlaceholder** — `https://jsonplaceholder.typicode.com/users` (usuarios).
- **Open-Meteo** — geocoding + forecast, sin API key (clima). *(API investigada.)*

## Tecnologías
HTML5, CSS3 (con variables y diseño responsive) y JavaScript puro (sin frameworks).
