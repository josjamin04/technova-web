/* =====================================================================
   auth.js  ·  Módulo: Núcleo del sistema
   Responsable: José Jamín García García (Líder)
   Autenticación simulada con roles + sesión + navbar compartido.
   No usa autenticación real: las credenciales viven en localStorage.
   ===================================================================== */

const USERS_KEY   = 'tn_users';
const SESSION_KEY = 'tn_session';

/* Enlaces del menú. Fuente única de verdad para toda la navegación.
   Si el equipo agrega una página, se registra aquí una sola vez. */
const NAV_ITEMS = [
  { key: 'inicio',    href: 'inicio.html',    label: 'Inicio' },
  { key: 'nosotros',  href: 'nosotros.html',  label: 'Nosotros' },
  { key: 'galeria',   href: 'galeria.html',   label: 'Galería' },
  { key: 'productos', href: 'productos.html', label: 'Servicios' },
  { key: 'usuarios',  href: 'usuarios.html',  label: 'Usuarios' },
  { key: 'clima',     href: 'clima.html',     label: 'Clima' },
  { key: 'contacto',  href: 'contacto.html',  label: 'Contacto' },
];

/* Crea las cuentas de prueba la primera vez que se abre la app. */
function seedUsers() {
  if (!localStorage.getItem(USERS_KEY)) {
    const users = [
      { username: 'admin',   password: 'admin123',   role: 'admin',   nombre: 'Administrador' },
      { username: 'usuario', password: 'usuario123', role: 'usuario', nombre: 'Invitado' },
    ];
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
}

/* Valida credenciales y abre sesión. Devuelve la sesión o null. */
function login(username, password) {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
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
  const raw = localStorage.getItem(SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = 'index.html';
}

/* Protege una página: si no hay sesión, regresa al login. */
function requireSession() {
  const session = getSession();
  if (!session) {
    window.location.href = 'index.html';
    return null;
  }
  return session;
}

/* Dibuja el navbar compartido. activeKey resalta la página actual. */
function renderNavbar(session, activeKey) {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  const links = NAV_ITEMS.map(item =>
    `<a href="${item.href}" class="${activeKey === item.key ? 'active' : ''}">${item.label}</a>`
  ).join('');

  nav.innerHTML = `
    <div class="nav-brand"><span class="brand-dot">◆</span> TechNova</div>
    <div class="nav-links">${links}</div>
    <div class="nav-user">
      <span>${session.nombre} <span class="badge">${session.role}</span></span>
      <button class="btn btn-ghost btn-sm" onclick="logout()">Cerrar sesión</button>
    </div>
  `;
}
