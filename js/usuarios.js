/* =====================================================================
   usuarios.js  ·  Módulo: Datos y APIs
   Responsable: Jorge Israel Aguilera Rueda
   Consume la API pública JSONPlaceholder y muestra:
   Nombre, Correo, Ciudad y Empresa de cada usuario.
   API: https://jsonplaceholder.typicode.com/users
   ===================================================================== */

const API_USUARIOS = 'https://jsonplaceholder.typicode.com/users';

async function cargarUsuarios() {
  const cont = document.getElementById('usuarios-cont');
  showLoading(cont, 'Consultando usuarios…');

  try {
    const usuarios = await fetchJSON(API_USUARIOS);
    renderUsuarios(usuarios, cont);
  } catch (err) {
    showError(cont, err.message);
  }
}

function renderUsuarios(usuarios, cont) {
  if (!usuarios.length) {
    showError(cont, 'No se encontraron usuarios.');
    return;
  }

  cont.innerHTML = `
    <div class="cards">
      ${usuarios.map(u => `
        <div class="card">
          <div class="card-body">
            <span class="chip">${u.company.name}</span>
            <h3>${u.name}</h3>
            <p>
              📧 ${u.email.toLowerCase()}<br>
              📍 ${u.address.city}
            </p>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', cargarUsuarios);
