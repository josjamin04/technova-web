/* =====================================================================
   auth.js  ·  Módulo: Núcleo del sistema
   Responsable: José Jamín García García (Líder)

   Tres responsabilidades:
     1. Sesión simulada con roles (no hay autenticación real: las
        credenciales viven en localStorage, como pide la práctica).
     2. Navbar compartido y responsivo (cajón lateral en móvil).
     3. Tema claro / oscuro persistente.

   La interfaz pública no cambió respecto a la versión anterior:
   seedUsers, login, getSession, logout, requireSession y renderNavbar
   siguen llamándose igual, así que las páginas de Isra y Lizet
   funcionan sin editar una sola línea.
   ===================================================================== */

'use strict';

const USERS_KEY   = 'tn_users';
const SESSION_KEY = 'tn_session';
const THEME_KEY   = 'tn_theme';

/* Fuente única de verdad de la navegación. Si el equipo agrega una
   página, se registra aquí una vez y aparece en todo el sitio. */
const NAV_ITEMS = [
  { key: 'inicio',    href: 'inicio.html',    label: 'Inicio'    },
  { key: 'nosotros',  href: 'nosotros.html',  label: 'Nosotros'  },
  { key: 'galeria',   href: 'galeria.html',   label: 'Galería'   },
  { key: 'productos', href: 'productos.html', label: 'Servicios' },
  { key: 'paises',    href: 'paises.html',    label: 'Países'    },
  { key: 'clima',     href: 'clima.html',     label: 'Clima'     },
  { key: 'juego',     href: 'juego.html',     label: 'Memorama'  },
  { key: 'contacto',  href: 'contacto.html',  label: 'Contacto'  },
];

/* =====================================================================
   Sesión
   ===================================================================== */

/* Crea las cuentas de prueba la primera vez que se abre la app. */
function seedUsers() {
  if (localStorage.getItem(USERS_KEY)) return;
  const users = [
    { username: 'admin',   password: 'admin123',   role: 'admin',   nombre: 'Administrador' },
    { username: 'usuario', password: 'usuario123', role: 'usuario', nombre: 'Invitado' },
  ];
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/* Lee una llave de localStorage como JSON sin tumbar la página si el
   contenido quedó corrupto (por ejemplo, editado a mano). */
function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
}

/* Valida credenciales y abre sesión. Devuelve la sesión o null. */
function login(username, password) {
  const users = readJSON(USERS_KEY, []);
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return null;

  const session = {
    username:  user.username,
    nombre:    user.nombre,
    role:      user.role,
    loginTime: new Date().toISOString(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

function getSession() {
  return readJSON(SESSION_KEY, null);
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = 'index.html';
}

/* Protege una página: si no hay sesión, regresa al login. */
function requireSession() {
  const session = getSession();
  if (!session) {
    window.location.replace('index.html');
    return null;
  }
  return session;
}

/* =====================================================================
   Tema claro / oscuro
   Vive junto al navbar porque el botón que lo controla es parte del
   navbar. Se aplica al <html> para que el CSS solo cambie tokens.
   ===================================================================== */
function getTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_KEY, theme);
  document.querySelectorAll('[data-theme-btn]').forEach(btn => {
    btn.textContent = theme === 'dark' ? '☀' : '☾';
    btn.setAttribute('aria-label', theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
  });
}

function toggleTheme() {
  applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

/* =====================================================================
   Navbar compartido
   ===================================================================== */
function renderNavbar(session, activeKey) {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  const links = NAV_ITEMS.map(item => `
    <a href="${item.href}"${activeKey === item.key ? ' class="active" aria-current="page"' : ''}>${item.label}</a>
  `).join('');

  nav.innerHTML = `
    <a class="nav-brand" href="inicio.html" aria-label="TechNova, ir a inicio">
      <span class="brand-dot" aria-hidden="true">◆</span> TechNova
    </a>

    <div class="nav-links" id="nav-links">${links}</div>

    <div class="nav-user">
      <div class="nav-who">
        <b>${session.nombre}</b>
        <span class="badge">${session.role}</span>
      </div>
      <button class="icon-btn" data-theme-btn type="button" title="Cambiar tema">☾</button>
      <button class="btn btn-ghost btn-sm" id="btn-logout" type="button">Salir</button>
      <button class="icon-btn nav-toggle" id="nav-toggle" type="button"
              aria-label="Abrir menú" aria-expanded="false" aria-controls="nav-links">☰</button>
    </div>
  `;

  applyTheme(getTheme());

  const links_el = nav.querySelector('#nav-links');
  const toggle   = nav.querySelector('#nav-toggle');
  const scrim    = document.createElement('div');
  scrim.className = 'nav-scrim';
  document.body.appendChild(scrim);

  const setDrawer = (open) => {
    links_el.classList.toggle('open', open);
    scrim.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '✕' : '☰';
    document.body.style.overflow = open ? 'hidden' : '';
  };

  toggle.addEventListener('click', () => setDrawer(!links_el.classList.contains('open')));
  scrim.addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setDrawer(false); });

  nav.querySelector('#btn-logout').addEventListener('click', logout);
  nav.querySelector('[data-theme-btn]').addEventListener('click', toggleTheme);
}
