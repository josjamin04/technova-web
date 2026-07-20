/* =====================================================================
   clima.js  ·  Módulo: Datos y APIs
   Responsable: Jorge Israel Aguilera Rueda
   Consume Open-Meteo (API pública, sin API key) en dos pasos:
     1) Geocoding: convierte el nombre de la ciudad en coordenadas.
     2) Forecast: obtiene el clima actual de esas coordenadas.
   Muestra: Ciudad, Temperatura, Estado del clima y Velocidad del viento.
   ===================================================================== */

const API_GEO      = 'https://geocoding-api.open-meteo.com/v1/search';
const API_FORECAST = 'https://api.open-meteo.com/v1/forecast';

/* Traduce los códigos WMO de Open-Meteo a texto + emoji en español. */
const WMO = {
  0:  ['Despejado', '☀️'],
  1:  ['Mayormente despejado', '🌤️'],
  2:  ['Parcialmente nublado', '⛅'],
  3:  ['Nublado', '☁️'],
  45: ['Niebla', '🌫️'],
  48: ['Niebla con escarcha', '🌫️'],
  51: ['Llovizna ligera', '🌦️'],
  53: ['Llovizna moderada', '🌦️'],
  55: ['Llovizna intensa', '🌧️'],
  61: ['Lluvia ligera', '🌦️'],
  63: ['Lluvia moderada', '🌧️'],
  65: ['Lluvia fuerte', '🌧️'],
  71: ['Nieve ligera', '🌨️'],
  73: ['Nieve moderada', '🌨️'],
  75: ['Nieve intensa', '❄️'],
  80: ['Chubascos ligeros', '🌦️'],
  81: ['Chubascos moderados', '🌧️'],
  82: ['Chubascos violentos', '⛈️'],
  95: ['Tormenta', '⛈️'],
  96: ['Tormenta con granizo', '⛈️'],
  99: ['Tormenta fuerte con granizo', '⛈️'],
};

function describirClima(codigo) {
  return WMO[codigo] || ['Condición desconocida', '🌡️'];
}

async function buscarClima(ciudad) {
  const card   = document.getElementById('weather-card');
  const estado = document.getElementById('clima-estado');
  card.classList.remove('show');
  estado.innerHTML = `<div class="status-msg"><div class="spinner"></div>Buscando "${ciudad}"…</div>`;

  try {
    // Paso 1: geocoding
    const geo = await fetchJSON(`${API_GEO}?name=${encodeURIComponent(ciudad)}&count=1&language=es&format=json`);
    if (!geo.results || !geo.results.length) {
      estado.innerHTML = `<div class="status-msg">No encontramos la ciudad "${ciudad}". Revisa el nombre.</div>`;
      return;
    }
    const lugar = geo.results[0];

    // Paso 2: forecast actual
    const clima = await fetchJSON(
      `${API_FORECAST}?latitude=${lugar.latitude}&longitude=${lugar.longitude}&current=temperature_2m,weather_code,wind_speed_10m`
    );
    const c = clima.current;
    const [texto, emoji] = describirClima(c.weather_code);

    estado.innerHTML = '';
    document.getElementById('w-ciudad').textContent = `${lugar.name}, ${lugar.country}`;
    document.getElementById('w-cond').textContent   = texto;
    document.getElementById('w-emoji').textContent  = emoji;
    document.getElementById('w-temp').textContent   = `${Math.round(c.temperature_2m)}°C`;
    document.getElementById('w-viento').textContent = `${c.wind_speed_10m} km/h`;
    document.getElementById('w-estado').textContent = texto;
    card.classList.add('show');
  } catch (err) {
    estado.innerHTML = `<div class="status-msg">⚠️ ${err.message}</div>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const form  = document.getElementById('form-clima');
  const input = document.getElementById('input-ciudad');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ciudad = input.value.trim();
    if (ciudad) buscarClima(ciudad);
  });

  // Búsqueda inicial de ejemplo
  buscarClima('Veracruz');
});
