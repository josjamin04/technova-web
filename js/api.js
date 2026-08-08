/* =====================================================================
   api.js  ·  Módulo: Datos y APIs
   Responsable: Jorge Israel Aguilera Rueda

   Utilidad compartida para consumir APIs públicas. La usan paises.js
   (REST Countries) y clima.js (Open-Meteo).

   Qué resuelve:
     · corta la espera a los 12 s en lugar de dejar la página colgada
     · traduce cualquier falla a un mensaje que el usuario entienda
     · pinta los estados de carga, error y vacío de forma idéntica en
       todas las páginas, con botón para reintentar
   ===================================================================== */

'use strict';

const API_TIMEOUT_MS = 12000;

/* GET que devuelve JSON. Lanza un Error con mensaje legible si falla. */
async function fetchJSON(url, { timeout = API_TIMEOUT_MS } = {}) {
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(), timeout);

  let res;
  try {
    res = await fetch(url, { signal: control.signal });
  } catch (falla) {
    throw new Error(falla.name === 'AbortError'
      ? 'El servicio tardó demasiado en responder. Vuelve a intentarlo.'
      : 'Sin conexión con el servicio. Revisa tu internet e inténtalo de nuevo.');
  } finally {
    clearTimeout(reloj);
  }

  if (!res.ok) {
    throw new Error(`El servicio respondió con error ${res.status}. Inténtalo más tarde.`);
  }

  try {
    return await res.json();
  } catch {
    throw new Error('El servicio devolvió datos con un formato inesperado.');
  }
}

/* ---------------------------------------------------------------------
   Estados visuales compartidos
   --------------------------------------------------------------------- */

function showLoading(contenedor, mensaje = 'Cargando…') {
  contenedor.innerHTML = `
    <div class="status-msg">
      <div class="spinner" aria-hidden="true"></div>
      <span>${TN.escapeHTML(mensaje)}</span>
    </div>
  `;
}

/* Rectángulos que imitan las tarjetas mientras llegan los datos:
   la página no salta de altura cuando aparece el contenido real. */
function showSkeletons(contenedor, cantidad = 8) {
  contenedor.innerHTML = `
    <div class="country-grid" aria-hidden="true">
      ${Array.from({ length: cantidad }, () => '<div class="skeleton sk-card"></div>').join('')}
    </div>
  `;
}

/* Error con acción: siempre se le dice al usuario qué hacer después. */
function showError(contenedor, mensaje, alReintentar) {
  contenedor.innerHTML = `
    <div class="status-msg" role="alert">
      <span class="big" aria-hidden="true">⚠️</span>
      <strong>No pudimos cargar la información</strong>
      <span>${TN.escapeHTML(mensaje)}</span>
      ${alReintentar ? '<button class="btn btn-primary btn-sm" id="btn-reintentar" type="button">Reintentar</button>' : ''}
    </div>
  `;
  if (alReintentar) {
    contenedor.querySelector('#btn-reintentar').addEventListener('click', alReintentar);
  }
}

function showEmpty(contenedor, titulo, ayuda) {
  contenedor.innerHTML = `
    <div class="status-msg">
      <span class="big" aria-hidden="true">🔍</span>
      <strong>${TN.escapeHTML(titulo)}</strong>
      <span>${TN.escapeHTML(ayuda)}</span>
    </div>
  `;
}
