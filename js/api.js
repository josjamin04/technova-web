/* =====================================================================
   api.js  ·  Módulo: Datos y APIs
   Responsable: Jorge Israel Aguilera Rueda (Apoyo técnico)
   Utilidad compartida para consumir APIs públicas con manejo de errores.
   La usan usuarios.js (JSONPlaceholder) y clima.js (Open-Meteo).
   ===================================================================== */

/* Hace un GET y devuelve JSON. Lanza error legible si algo falla,
   para que cada página muestre un mensaje claro al usuario. */
async function fetchJSON(url) {
  let res;
  try {
    res = await fetch(url);
  } catch (networkError) {
    throw new Error('No hay conexión con el servicio. Revisa tu internet e inténtalo de nuevo.');
  }
  if (!res.ok) {
    throw new Error(`El servicio respondió con un error (${res.status}). Inténtalo más tarde.`);
  }
  return res.json();
}

/* Helpers para pintar estados de carga / error de forma consistente. */
function showLoading(container, mensaje = 'Cargando…') {
  container.innerHTML = `<div class="status-msg"><div class="spinner"></div>${mensaje}</div>`;
}
function showError(container, mensaje) {
  container.innerHTML = `<div class="status-msg">⚠️ ${mensaje}</div>`;
}
