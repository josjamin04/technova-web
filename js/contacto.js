/* =====================================================================
   contacto.js  ·  Página de Contacto (Fase 5: conflicto resuelto)
   Trabajada por Jamín y Lizet — versión final integrada.

   Valida campo por campo y guarda el mensaje con su fecha de envío en
   localStorage (no hay servidor: es la práctica del parcial).
   Cada error se muestra junto al campo que lo causó, no en un alert.
   ===================================================================== */

'use strict';

const MENSAJES_KEY = 'tn_mensajes';

/* Regla de correo suficiente para un formulario: algo@algo.algo */
const RE_CORREO = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

/* Marca o limpia el error de un campo y devuelve si es válido. */
function validarCampo(idGrupo, valido) {
  document.getElementById(idGrupo).classList.toggle('field-error', !valido);
  return valido;
}

document.addEventListener('DOMContentLoaded', () => {
  const form   = document.getElementById('form-contacto');
  const aviso  = document.getElementById('contacto-ok');
  const nombre = document.getElementById('c-nombre');
  const correo = document.getElementById('c-correo');
  const texto  = document.getElementById('c-mensaje');

  const reglas = [
    [nombre, 'f-nombre',  (v) => v.trim().length >= 3],
    [correo, 'f-correo',  (v) => RE_CORREO.test(v.trim())],
    [texto,  'f-mensaje', (v) => v.trim().length >= 10],
  ];

  /* El error desaparece en cuanto el campo se corrige. */
  reglas.forEach(([campo, grupo, regla]) => {
    campo.addEventListener('input', () => {
      if (document.getElementById(grupo).classList.contains('field-error')) {
        validarCampo(grupo, regla(campo.value));
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    aviso.classList.remove('show');

    /* Se validan todos los campos, no solo el primero que falla: así el
       usuario ve de una vez todo lo que hay que corregir. */
    const resultados = reglas.map(([campo, grupo, regla]) => validarCampo(grupo, regla(campo.value)));
    const primerError = resultados.indexOf(false);

    if (primerError !== -1) {
      reglas[primerError][0].focus();
      TN.toast('Revisa los campos marcados antes de enviar.', 'error');
      return;
    }

    const envio = {
      nombre:  nombre.value.trim(),
      correo:  correo.value.trim(),
      mensaje: texto.value.trim(),
      fecha:   new Date().toISOString(),   // fecha de envío (aporte de Lizet)
    };

    let previos = [];
    try { previos = JSON.parse(localStorage.getItem(MENSAJES_KEY) || '[]'); } catch { previos = []; }
    previos.push(envio);
    localStorage.setItem(MENSAJES_KEY, JSON.stringify(previos));

    form.reset();
    aviso.classList.add('show');
    TN.toast('Mensaje enviado. Gracias por escribirnos.');
    setTimeout(() => aviso.classList.remove('show'), 5000);
  });
});
