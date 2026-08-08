/* =====================================================================
   clima.js  ·  Módulo: Datos y APIs
   Responsable: Jorge Israel Aguilera Rueda

   API de ejemplo: Open-Meteo — https://open-meteo.com (sin llave)

   Se consume en dos pasos:
     1. Geocodificación: convierte el nombre de la ciudad en coordenadas.
     2. Pronóstico: condiciones actuales y cinco días para esas coordenadas.

   Muestra lo que pide la práctica —ciudad, temperatura, estado del clima
   y velocidad del viento— más humedad, sensación térmica y pronóstico.

   Integración con el explorador de países: si la página se abre con
   ?ciudad=Nombre (el botón "Ver clima de su capital"), la búsqueda se
   hace sola al cargar.
   ===================================================================== */

'use strict';

const API_GEO      = 'https://geocoding-api.open-meteo.com/v1/search';
const API_FORECAST = 'https://api.open-meteo.com/v1/forecast';
const CIUDAD_INICIAL = 'Veracruz';

/* Códigos WMO de Open-Meteo → texto en español, ícono y color del
   resplandor de la tarjeta. */
const WMO = {
  0:  ['Despejado', '☀️', 'rgba(239,159,42,.55)'],
  1:  ['Mayormente despejado', '🌤️', 'rgba(239,159,42,.45)'],
  2:  ['Parcialmente nublado', '⛅', 'rgba(108,75,246,.45)'],
  3:  ['Nublado', '☁️', 'rgba(120,130,160,.5)'],
  45: ['Niebla', '🌫️', 'rgba(120,130,160,.5)'],
  48: ['Niebla con escarcha', '🌫️', 'rgba(120,130,160,.5)'],
  51: ['Llovizna ligera', '🌦️', 'rgba(60,120,220,.5)'],
  53: ['Llovizna moderada', '🌦️', 'rgba(60,120,220,.5)'],
  55: ['Llovizna intensa', '🌧️', 'rgba(60,120,220,.55)'],
  56: ['Llovizna helada', '🌧️', 'rgba(60,140,220,.5)'],
  57: ['Llovizna helada intensa', '🌧️', 'rgba(60,140,220,.5)'],
  61: ['Lluvia ligera', '🌦️', 'rgba(45,110,215,.5)'],
  63: ['Lluvia moderada', '🌧️', 'rgba(45,110,215,.55)'],
  65: ['Lluvia fuerte', '🌧️', 'rgba(30,90,200,.6)'],
  66: ['Lluvia helada', '🌧️', 'rgba(45,110,215,.5)'],
  67: ['Lluvia helada intensa', '🌧️', 'rgba(30,90,200,.55)'],
  71: ['Nieve ligera', '🌨️', 'rgba(150,190,230,.5)'],
  73: ['Nieve moderada', '🌨️', 'rgba(150,190,230,.5)'],
  75: ['Nieve intensa', '❄️', 'rgba(150,190,230,.6)'],
  77: ['Granos de nieve', '🌨️', 'rgba(150,190,230,.5)'],
  80: ['Chubascos ligeros', '🌦️', 'rgba(45,110,215,.5)'],
  81: ['Chubascos moderados', '🌧️', 'rgba(45,110,215,.55)'],
  82: ['Chubascos violentos', '⛈️', 'rgba(232,35,107,.5)'],
  85: ['Chubascos de nieve', '🌨️', 'rgba(150,190,230,.5)'],
  86: ['Chubascos de nieve intensos', '❄️', 'rgba(150,190,230,.55)'],
  95: ['Tormenta', '⛈️', 'rgba(232,35,107,.5)'],
  96: ['Tormenta con granizo', '⛈️', 'rgba(232,35,107,.55)'],
  99: ['Tormenta fuerte con granizo', '⛈️', 'rgba(232,35,107,.6)'],
};

const describirClima = (codigo) => WMO[codigo] || ['Condición desconocida', '🌡️', 'rgba(108,75,246,.45)'];

/* Escribe en un elemento por id sin usar innerHTML: nada de lo que
   devuelve la API se interpreta como HTML. */
const poner = (id, texto) => { document.getElementById(id).textContent = texto; };

/* Cifra grande + unidad chica, sin innerHTML. Así "16 km/h" no desborda
   su celda y se lee primero el número, que es lo que importa. */
function ponerCifra(id, valor, unidad) {
  const el = document.getElementById(id);
  el.textContent = String(valor);
  const u = document.createElement('small');
  u.textContent = unidad;
  el.append(u);
}

async function buscarClima(ciudad) {
  const tarjeta = document.getElementById('weather-card');
  const estado  = document.getElementById('clima-estado');

  tarjeta.classList.remove('show');
  showLoading(estado, `Buscando "${ciudad}"…`);

  try {
    /* Paso 1 · geocodificación */
    const geo = await fetchJSON(
      `${API_GEO}?name=${encodeURIComponent(ciudad)}&count=1&language=es&format=json`
    );

    if (!geo.results?.length) {
      showEmpty(estado, `No encontramos "${ciudad}"`,
        'Revisa la ortografía o escribe el nombre en español, por ejemplo "Tokio".');
      return;
    }
    const lugar = geo.results[0];

    /* Paso 2 · pronóstico */
    const clima = await fetchJSON(
      `${API_FORECAST}?latitude=${lugar.latitude}&longitude=${lugar.longitude}` +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
      '&timezone=auto&forecast_days=5'
    );

    const ahora = clima.current;
    const [texto, icono, resplandor] = describirClima(ahora.weather_code);

    estado.innerHTML = '';
    /* El título se queda corto (ciudad y país). El estado o provincia
       va en la línea chica: nombres como "Estado de Veracruz-Llave"
       rompían el encabezado. */
    poner('w-ciudad', [lugar.name, lugar.country].filter(Boolean).join(', '));
    poner('w-cond',     texto);
    const region = lugar.admin1 && lugar.admin1 !== lugar.name ? `${lugar.admin1} · ` : '';
    poner('w-hora', `${region}hora local: ${TN.fechaHora(ahora.time)}`);
    poner('w-emoji',    icono);
    poner('w-temp',     `${Math.round(ahora.temperature_2m)}°C`);
    poner('w-estado',   texto);
    ponerCifra('w-viento', Math.round(ahora.wind_speed_10m), ' km/h');
    poner('w-humedad',  `${ahora.relative_humidity_2m}%`);
    poner('w-sensacion', `${Math.round(ahora.apparent_temperature)}°C`);

    tarjeta.style.setProperty('--w-glow', resplandor);
    pintarPronostico(clima.daily);
    tarjeta.classList.add('show');

    /* La URL guarda la ciudad consultada: el enlace se puede compartir. */
    const url = new URL(window.location.href);
    url.searchParams.set('ciudad', lugar.name);
    window.history.replaceState({}, '', url);

  } catch (falla) {
    showError(estado, falla.message, () => buscarClima(ciudad));
  }
}

function pintarPronostico(daily) {
  const zona = document.getElementById('w-pronostico');
  if (!daily?.time?.length) { zona.innerHTML = ''; return; }

  zona.innerHTML = daily.time.map((fecha, i) => {
    const [, icono] = describirClima(daily.weather_code[i]);
    const max = Math.round(daily.temperature_2m_max[i]);
    const min = Math.round(daily.temperature_2m_min[i]);
    return `
      <div class="fday">
        <div class="d">${TN.escapeHTML(i === 0 ? 'hoy' : TN.diaCorto(fecha))}</div>
        <div class="i" aria-hidden="true">${icono}</div>
        <div class="t"><b>${max}°</b> <span>${min}°</span></div>
      </div>
    `;
  }).join('');
}

/* ---------------------------------------------------------------------
   Eventos
   --------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  const form  = document.getElementById('form-clima');
  const campo = document.getElementById('input-ciudad');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ciudad = campo.value.trim();
    if (ciudad) buscarClima(ciudad);
  });

  document.getElementById('city-chips').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-ciudad]');
    if (!chip) return;
    campo.value = chip.dataset.ciudad;
    buscarClima(chip.dataset.ciudad);
  });

  /* Ciudad recibida desde el explorador de países, o la de casa. */
  const desdeURL = new URLSearchParams(window.location.search).get('ciudad');
  const inicial = (desdeURL || CIUDAD_INICIAL).trim();
  campo.value = inicial;
  buscarClima(inicial);
});
