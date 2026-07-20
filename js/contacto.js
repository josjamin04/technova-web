/* =====================================================================
   contacto.js  ·  Página de Contacto (Fase 5: conflicto resuelto)
   Modificada por Jamín y Lizet — versión final integrada.
   Valida el formulario y guarda el mensaje con su fecha de envío.
   ===================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-contacto');
  const ok   = document.getElementById('contacto-ok');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const mensaje = document.getElementById('c-mensaje').value.trim();

    // Validación mínima del mensaje (aporte de Lizet)
    if (mensaje.length < 10) {
      alert('Cuéntanos un poco más: el mensaje debe tener al menos 10 caracteres.');
      return;
    }

    const envio = {
      nombre:  document.getElementById('c-nombre').value.trim(),
      correo:  document.getElementById('c-correo').value.trim(),
      mensaje: mensaje,
      fecha:   new Date().toISOString(),   // fecha de envío (aporte de Lizet)
    };

    const previos = JSON.parse(localStorage.getItem('tn_mensajes') || '[]');
    previos.push(envio);
    localStorage.setItem('tn_mensajes', JSON.stringify(previos));

    form.reset();
    ok.style.display = 'block';
    setTimeout(() => { ok.style.display = 'none'; }, 4000);
  });
});
