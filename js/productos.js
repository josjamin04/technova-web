/* =====================================================================
   productos.js  ·  Módulo: Contenido corporativo
   Responsable: Lizet Del Carmen Martínez Vera
   Catálogo de servicios/productos con CRUD (alta, edición, baja)
   guardado en localStorage. Muestra al menos 5 servicios con
   imagen y descripción, en formato de tarjetas.
   ===================================================================== */

const PRODUCTOS_KEY = 'tn_productos';

/* Catálogo inicial: se carga la primera vez (mínimo 5 servicios). */
const SEED_PRODUCTOS = [
  { id: 'p1', nombre: 'Desarrollo Web',        desc: 'Sitios y aplicaciones web modernas, rápidas y responsivas.', precio: 12000, img: 'https://picsum.photos/seed/web/400/300' },
  { id: 'p2', nombre: 'Aplicaciones móviles',  desc: 'Apps nativas e híbridas para Android e iOS.',                 precio: 18000, img: 'https://picsum.photos/seed/mobile/400/300' },
  { id: 'p3', nombre: 'Consultoría',           desc: 'Acompañamiento tecnológico y arquitectura de software.',      precio: 8000,  img: 'https://picsum.photos/seed/consult/400/300' },
  { id: 'p4', nombre: 'Soporte técnico',       desc: 'Mantenimiento y soporte 24/7 para tus sistemas.',             precio: 5000,  img: 'https://picsum.photos/seed/support/400/300' },
  { id: 'p5', nombre: 'Seguridad informática', desc: 'Auditorías, protección de datos y respuesta a incidentes.',   precio: 15000, img: 'https://picsum.photos/seed/security/400/300' },
];

let editandoId = null;

function initProductos() {
  if (!localStorage.getItem(PRODUCTOS_KEY)) {
    setData(PRODUCTOS_KEY, SEED_PRODUCTOS);
  }
  renderProductos();
}

function renderProductos() {
  const cont = document.getElementById('productos-cont');
  const productos = getData(PRODUCTOS_KEY);

  if (!productos.length) {
    cont.innerHTML = `<div class="status-msg">Aún no hay servicios. Usa “Agregar servicio” para crear el primero.</div>`;
    return;
  }

  cont.innerHTML = `
    <div class="cards">
      ${productos.map(p => `
        <div class="card">
          <img class="card-img" src="${p.img}" alt="${p.nombre}" loading="lazy">
          <div class="card-body">
            <h3>${p.nombre}</h3>
            <p>${p.desc}</p>
            <div class="precio">$${Number(p.precio).toLocaleString('es-MX')}</div>
            <div class="card-actions" data-admin>
              <button class="btn btn-ghost btn-sm" onclick="abrirModal('${p.id}')">Editar</button>
              <button class="btn btn-danger btn-sm" onclick="eliminarProducto('${p.id}')">Eliminar</button>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  aplicarPermisos();
}

/* Solo el administrador puede crear, editar o eliminar. */
function aplicarPermisos() {
  const session = getSession();
  const esAdmin = session && session.role === 'admin';
  document.querySelectorAll('[data-admin]').forEach(el => {
    el.style.display = esAdmin ? 'flex' : 'none';
  });
  const btnNuevo = document.getElementById('btn-nuevo');
  if (btnNuevo) btnNuevo.style.display = esAdmin ? 'inline-flex' : 'none';
}

function abrirModal(id = null) {
  editandoId = id;
  const modal = document.getElementById('modal');
  const titulo = document.getElementById('modal-titulo');

  if (id) {
    const p = getData(PRODUCTOS_KEY).find(x => x.id === id);
    titulo.textContent = 'Editar servicio';
    document.getElementById('f-nombre').value = p.nombre;
    document.getElementById('f-desc').value   = p.desc;
    document.getElementById('f-precio').value = p.precio;
    document.getElementById('f-img').value    = p.img;
  } else {
    titulo.textContent = 'Agregar servicio';
    document.getElementById('form-producto').reset();
  }
  modal.classList.add('open');
}

function cerrarModal() {
  document.getElementById('modal').classList.remove('open');
  editandoId = null;
}

function guardarProducto(e) {
  e.preventDefault();
  const productos = getData(PRODUCTOS_KEY);

  const datos = {
    nombre: document.getElementById('f-nombre').value.trim(),
    desc:   document.getElementById('f-desc').value.trim(),
    precio: Number(document.getElementById('f-precio').value) || 0,
    img:    document.getElementById('f-img').value.trim() || 'https://picsum.photos/seed/nuevo/400/300',
  };

  if (editandoId) {
    const i = productos.findIndex(x => x.id === editandoId);
    productos[i] = { ...productos[i], ...datos };
  } else {
    productos.push({ id: nuevoId(), ...datos });
  }

  setData(PRODUCTOS_KEY, productos);
  cerrarModal();
  renderProductos();
}

function eliminarProducto(id) {
  if (!confirm('¿Eliminar este servicio del catálogo?')) return;
  const productos = getData(PRODUCTOS_KEY).filter(x => x.id !== id);
  setData(PRODUCTOS_KEY, productos);
  renderProductos();
}

document.addEventListener('DOMContentLoaded', () => {
  initProductos();
  document.getElementById('form-producto').addEventListener('submit', guardarProducto);
});
