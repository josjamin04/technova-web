/* =====================================================================
   storage.js  ·  Módulo: Contenido corporativo
   Responsable: Lizet Del Carmen Martínez Vera
   Pequeña utilidad para guardar y leer datos en localStorage.
   La usa productos.js para el catálogo (altas, ediciones y bajas).
   ===================================================================== */

/* Lee una colección guardada. Si no existe, devuelve el valor por defecto. */
function getData(key, porDefecto = []) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : porDefecto;
}

/* Guarda una colección completa. */
function setData(key, valor) {
  localStorage.setItem(key, JSON.stringify(valor));
}

/* Genera un id sencillo y único para cada registro nuevo. */
function nuevoId() {
  return 'id_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
}
