/* =====================================================================
   ui.js  ·  Módulo: Núcleo del sistema
   Responsable: José Jamín García García (Líder)

   Utilidades de interfaz que comparten todas las páginas:
     · revelado al hacer scroll (una sola animación reutilizable)
     · avisos flotantes (toast)
     · formato de números y fechas en español
     · escapeHTML para nunca inyectar texto del usuario o de una API
       directamente en el DOM

   Se expone un solo objeto global, TN, para no ensuciar window.
   ===================================================================== */

'use strict';

const TN = (() => {

  /* ---------- Seguridad: escapar texto antes de armar HTML ---------- */
  const escapeHTML = (valor) => String(valor ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  /* ---------- Formato en español de México ---------- */
  const nf = new Intl.NumberFormat('es-MX');
  const numero = (n) => (Number.isFinite(n) ? nf.format(n) : '—');

  const fechaHora = (iso) => new Intl.DateTimeFormat('es-MX', {
    weekday: 'long', hour: '2-digit', minute: '2-digit',
  }).format(iso ? new Date(iso) : new Date());

  const diaCorto = (iso) => new Intl.DateTimeFormat('es-MX', { weekday: 'short' })
    .format(new Date(`${iso}T12:00:00`)).replace('.', '');

  /* ---------- Revelado al hacer scroll ---------- */
  const prefiereQuieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function revelar() {
    const objetivos = document.querySelectorAll('.reveal, .gitgraph');
    if (prefiereQuieto() || !('IntersectionObserver' in window)) {
      objetivos.forEach(el => el.classList.add('in'));
      return;
    }
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add('in');
        obs.unobserve(target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    objetivos.forEach(el => obs.observe(el));
  }

  /* ---------- Conteo animado de los números del cintillo ---------- */
  function contar() {
    document.querySelectorAll('[data-count]').forEach(el => {
      const final = Number(el.dataset.count);
      if (!Number.isFinite(final) || prefiereQuieto()) { el.textContent = numero(final); return; }

      const duracion = 900;
      const inicio = performance.now();
      const paso = (t) => {
        const p = Math.min((t - inicio) / duracion, 1);
        el.textContent = numero(Math.round(final * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    });
  }

  /* ---------- Avisos flotantes ---------- */
  function toast(mensaje, tipo = 'ok') {
    let zona = document.getElementById('toasts');
    if (!zona) {
      zona = document.createElement('div');
      zona.id = 'toasts';
      zona.setAttribute('role', 'status');
      zona.setAttribute('aria-live', 'polite');
      document.body.appendChild(zona);
    }
    const aviso = document.createElement('div');
    aviso.className = `toast ${tipo === 'error' ? 'error' : ''}`;
    aviso.innerHTML = `<span class="dot"></span><span>${escapeHTML(mensaje)}</span>`;
    zona.appendChild(aviso);

    setTimeout(() => {
      aviso.classList.add('out');
      aviso.addEventListener('animationend', () => aviso.remove(), { once: true });
    }, 3200);
  }

  /* ---------- Arranque ---------- */
  /* Se marca de inmediato (no en DOMContentLoaded) para que el CSS
     esconda los elementos animados antes del primer pintado. */
  document.documentElement.classList.add('js-ready');

  function init() {
    document.querySelectorAll('[data-year]').forEach(el => {
      el.textContent = String(new Date().getFullYear());
    });
    revelar();
    contar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { escapeHTML, numero, fechaHora, diaCorto, toast, revelar };
})();
