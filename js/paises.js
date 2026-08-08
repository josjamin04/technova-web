/* =====================================================================
   paises.js  ·  Módulo: Datos y APIs
   Responsable: Jorge Israel Aguilera Rueda

   API investigada: REST Countries v3.1 — https://restcountries.com
   Pública, sin llave de acceso.

   ---------------------------------------------------------------------
   Por qué hay dos fuentes
   ---------------------------------------------------------------------
   restcountries.com se cae de vez en cuando y, cuando responde con
   error, no manda la cabecera Access-Control-Allow-Origin: el navegador
   lo reporta como "blocked by CORS policy" y la página se queda vacía.

   Para que eso no arruine la demostración, la carga tiene respaldo:

     1. restcountries.com/v3.1/all  (la API investigada)
     2. si falla, el mismo conjunto de datos publicado en GitHub
        (mledoze/countries, que es la fuente de la que vive la API)

   Las dos respuestas se normalizan a la misma forma, así que el resto
   del código no sabe ni le importa cuál contestó. Junto al conteo se
   indica qué fuente respondió.

   Las banderas se piden como imagen a flagcdn.com. Al ser <img> no
   necesitan CORS, y si tampoco cargaran se muestra el emoji del país.
   ===================================================================== */

'use strict';

const CAMPOS = 'name,translations,cca2,cca3,capital,region,subregion,area';
const FUENTES = [
  {
    id: 'restcountries.com',
    etiqueta: 'API REST Countries',
    url: `https://restcountries.com/v3.1/all?fields=${CAMPOS},population`,
  },
  {
    id: 'github/mledoze',
    etiqueta: 'respaldo en GitHub',
    url: 'https://raw.githubusercontent.com/mledoze/countries/master/countries.json',
  },
];

const API_DETALLE = (codigo) =>
  `https://restcountries.com/v3.1/alpha/${encodeURIComponent(codigo)}`;

const REGIONES_ES = {
  Americas: 'América', Europe: 'Europa', Asia: 'Asia',
  Africa: 'África', Oceania: 'Oceanía', Antarctic: 'Antártida',
};

const SUBREGIONES_ES = {
  'North America': 'Norteamérica', 'South America': 'Sudamérica',
  'Central America': 'Centroamérica', Caribbean: 'Caribe',
  'Northern America': 'América del Norte',
  'Latin America and the Caribbean': 'Latinoamérica y el Caribe',
  'Northern Europe': 'Europa del Norte', 'Southern Europe': 'Europa del Sur',
  'Western Europe': 'Europa Occidental', 'Eastern Europe': 'Europa Oriental',
  'Central Europe': 'Europa Central', 'Southeast Europe': 'Sudeste de Europa',
  'Eastern Asia': 'Asia Oriental', 'Southern Asia': 'Asia del Sur',
  'South-Eastern Asia': 'Sudeste Asiático', 'Western Asia': 'Asia Occidental',
  'Central Asia': 'Asia Central',
  'Northern Africa': 'Norte de África', 'Western Africa': 'África Occidental',
  'Middle Africa': 'África Central', 'Eastern Africa': 'África Oriental',
  'Southern Africa': 'África Austral',
  'Australia and New Zealand': 'Australia y Nueva Zelanda',
  Melanesia: 'Melanesia', Micronesia: 'Micronesia', Polynesia: 'Polinesia',
};

const IDIOMAS_ES = {
  Spanish: 'Español', English: 'Inglés', French: 'Francés', Portuguese: 'Portugués',
  German: 'Alemán', Italian: 'Italiano', Dutch: 'Neerlandés', Arabic: 'Árabe',
  Russian: 'Ruso', Chinese: 'Chino', Mandarin: 'Mandarín', Japanese: 'Japonés',
  Korean: 'Coreano', Hindi: 'Hindi', Bengali: 'Bengalí', Urdu: 'Urdu',
  Turkish: 'Turco', Greek: 'Griego', Hebrew: 'Hebreo', Persian: 'Persa',
  Swahili: 'Suajili', Vietnamese: 'Vietnamita', Thai: 'Tailandés', Malay: 'Malayo',
  Indonesian: 'Indonesio', Filipino: 'Filipino', Tagalog: 'Tagalo',
  Polish: 'Polaco', Czech: 'Checo', Slovak: 'Eslovaco', Hungarian: 'Húngaro',
  Romanian: 'Rumano', Bulgarian: 'Búlgaro', Serbian: 'Serbio', Croatian: 'Croata',
  Ukrainian: 'Ucraniano', Swedish: 'Sueco', Norwegian: 'Noruego', Danish: 'Danés',
  Finnish: 'Finés', Icelandic: 'Islandés', Irish: 'Irlandés', Maltese: 'Maltés',
  Albanian: 'Albanés', Armenian: 'Armenio', Georgian: 'Georgiano',
  Estonian: 'Estonio', Latvian: 'Letón', Lithuanian: 'Lituano',
  Slovene: 'Esloveno', Macedonian: 'Macedonio', Bosnian: 'Bosnio',
  Afrikaans: 'Afrikáans', Amharic: 'Amárico', Somali: 'Somalí', Hausa: 'Hausa',
  Zulu: 'Zulú', Berber: 'Bereber', Nepali: 'Nepalí', Sinhala: 'Cingalés',
  Burmese: 'Birmano', Khmer: 'Jemer', Lao: 'Lao', Mongolian: 'Mongol',
  Kazakh: 'Kazajo', Uzbek: 'Uzbeko', Quechua: 'Quechua', Aymara: 'Aimara',
  Latin: 'Latín',
};

const regionES    = (r) => REGIONES_ES[r] || r || '—';
const subregionES = (s) => SUBREGIONES_ES[s] || s || '';
const idiomaES    = (i) => IDIOMAS_ES[i] || i;

/* Estado de la vista. Un solo objeto: cualquier cambio pasa por
   pintar() y no hay dos verdades. */
const estado = {
  paises: [],
  fuente: null,
  filtro: { texto: '', region: '', orden: 'nombre' },
};

const cacheDetalle = new Map();

/* ---------------------------------------------------------------------
   Normalización: las dos fuentes terminan con la misma forma
   --------------------------------------------------------------------- */
function normalizar(bruto) {
  const cca2 = (bruto.cca2 || '').toLowerCase();
  return {
    nombre:    bruto.translations?.spa?.common || bruto.name?.common || 'Sin nombre',
    oficial:   bruto.translations?.spa?.official || bruto.name?.official || '',
    cca2,
    cca3:      bruto.cca3 || '',
    capital:   Array.isArray(bruto.capital) && bruto.capital.length ? bruto.capital[0] : '—',
    region:    bruto.region || '',
    subregion: bruto.subregion || '',
    area:      Number.isFinite(bruto.area) ? bruto.area : null,
    poblacion: Number.isFinite(bruto.population) ? bruto.population : null,
    emoji:     bruto.flag || '',
    /* Estos tres vienen en las dos fuentes, así que el detalle se
       completa aunque restcountries no responda. */
    idiomas:   bruto.languages || null,
    monedas:   bruto.currencies || null,
    fronteras: Array.isArray(bruto.borders) ? bruto.borders.length : null,
    /* flagcdn sirve la bandera por código de dos letras */
    bandera:   cca2 ? `https://flagcdn.com/w320/${cca2}.png` : '',
  };
}

/* ---------------------------------------------------------------------
   Carga con respaldo
   --------------------------------------------------------------------- */
async function cargarPaises() {
  const cont = document.getElementById('paises-cont');
  showSkeletons(cont, 8);
  document.getElementById('conteo').textContent = 'Cargando países…';

  const fallos = [];

  for (const fuente of FUENTES) {
    try {
      const datos = await fetchJSON(fuente.url, { timeout: 15000 });
      if (!Array.isArray(datos) || !datos.length) throw new Error('la respuesta llegó vacía');

      estado.paises = datos.map(normalizar);
      estado.fuente = fuente;
      pintar();
      return;
    } catch (falla) {
      fallos.push(`${fuente.id} (${falla.message})`);
      console.warn(`[paises] falló ${fuente.id}, se intenta el respaldo`, falla);
    }
  }

  document.getElementById('conteo').textContent = 'Sin datos';
  showError(cont, `No respondió ninguna de las dos fuentes: ${fallos.join(' · ')}`, cargarPaises);
}

/* ---------------------------------------------------------------------
   Filtrado, orden y pintado
   --------------------------------------------------------------------- */
function aplicarFiltros() {
  const { texto, region, orden } = estado.filtro;
  const busqueda = texto.trim().toLowerCase();

  const lista = estado.paises.filter((p) => {
    if (region && p.region !== region) return false;
    if (!busqueda) return true;
    return p.nombre.toLowerCase().includes(busqueda)
        || p.capital.toLowerCase().includes(busqueda);
  });

  if (orden === 'area-desc')     lista.sort((a, b) => (b.area || 0) - (a.area || 0));
  else if (orden === 'area-asc') lista.sort((a, b) => (a.area || 0) - (b.area || 0));
  else lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  return lista;
}

function tarjeta(p) {
  const nombre = TN.escapeHTML(p.nombre);
  return `
    <button class="country-card" type="button" data-codigo="${TN.escapeHTML(p.cca3)}"
            aria-label="Ver el detalle de ${nombre}">
      <span class="flag">
        ${p.bandera
          ? `<img src="${TN.escapeHTML(p.bandera)}" alt="Bandera de ${nombre}"
                  loading="lazy" width="320" height="192"
                  data-emoji="${TN.escapeHTML(p.emoji)}">`
          : `<span class="flag-emoji" aria-hidden="true">${TN.escapeHTML(p.emoji)}</span>`}
        <span class="code">${TN.escapeHTML(p.cca3 || '—')}</span>
      </span>
      <span class="info">
        <span class="name">${nombre}</span>
        <span class="row"><span>Capital</span><span>${TN.escapeHTML(p.capital)}</span></span>
        <span class="row"><span>Superficie</span><span>${p.area ? `${TN.numero(p.area)} km²` : '—'}</span></span>
        <span class="region">${TN.escapeHTML(regionES(p.region))}</span>
      </span>
    </button>
  `;
}

function pintar() {
  const cont   = document.getElementById('paises-cont');
  const conteo = document.getElementById('conteo');
  const lista  = aplicarFiltros();

  conteo.innerHTML = `<b>${lista.length}</b> de ${estado.paises.length} países`;

  const pie = document.getElementById('fuente');
  if (pie && estado.fuente) pie.textContent = `Fuente: ${estado.fuente.etiqueta}`;

  if (!lista.length) {
    showEmpty(cont, 'Ningún país coincide',
      'Prueba con otro nombre, revisa la ortografía o cambia el filtro de región.');
    return;
  }

  cont.innerHTML = `<div class="country-grid">${lista.map(tarjeta).join('')}</div>`;
}

/* Si flagcdn no responde, la bandera se cambia por el emoji del país.
   El evento error no burbujea, por eso se escucha en fase de captura. */
function banderaDeRespaldo(e) {
  const img = e.target;
  if (img.tagName !== 'IMG' || !img.dataset.emoji) return;
  const emoji = document.createElement('span');
  emoji.className = 'flag-emoji';
  emoji.setAttribute('aria-hidden', 'true');
  emoji.textContent = img.dataset.emoji;
  img.replaceWith(emoji);
}

/* ---------------------------------------------------------------------
   Detalle del país
   --------------------------------------------------------------------- */
async function abrirDetalle(codigo) {
  const capa   = document.getElementById('detalle');
  const cuerpo = document.getElementById('d-cuerpo');
  const base   = estado.paises.find((p) => p.cca3 === codigo);
  if (!base) return;

  capa.classList.add('open');
  document.body.style.overflow = 'hidden';

  /* Se pinta de inmediato con lo que ya se tiene y luego se completa:
     el usuario nunca ve una ventana en blanco. */
  cuerpo.innerHTML = vistaDetalle(base, cacheDetalle.get(codigo) || null);

  if (cacheDetalle.has(codigo)) return;

  try {
    const datos = await fetchJSON(API_DETALLE(codigo), { timeout: 10000 });
    const extra = Array.isArray(datos) ? datos[0] : datos;
    cacheDetalle.set(codigo, extra);
    if (capa.classList.contains('open')) cuerpo.innerHTML = vistaDetalle(base, extra);
  } catch (falla) {
    console.warn('[paises] el detalle ampliado no cargó', falla);
    cacheDetalle.set(codigo, null);
    if (capa.classList.contains('open')) cuerpo.innerHTML = vistaDetalle(base, null);
  }
}

function vistaDetalle(p, extra) {
  const pendiente = extra === null ? '—' : 'cargando…';

  const listaIdiomas = extra?.languages || p.idiomas;
  const idiomas = listaIdiomas
    ? Object.values(listaIdiomas).map(idiomaES).join(', ') : null;

  const listaMonedas = extra?.currencies || p.monedas;
  const monedas = listaMonedas
    ? Object.entries(listaMonedas)
        .map(([codigo, m]) => `${codigo}${m.symbol ? ` (${m.symbol})` : ''}`).join(', ') : null;
  const zonas = Array.isArray(extra?.timezones) && extra.timezones.length
    ? extra.timezones.slice(0, 3).join(' · ') +
      (extra.timezones.length > 3 ? ` +${extra.timezones.length - 3}` : '') : null;
  const vecinos   = Array.isArray(extra?.borders) ? extra.borders.length : p.fronteras;
  const poblacion = Number.isFinite(extra?.population) ? extra.population : p.poblacion;
  const mapa = extra?.maps?.googleMaps
    || (p.capital !== '—' ? `https://www.google.com/maps/search/${encodeURIComponent(p.capital)}` : '');

  const filas = [
    ['Capital', p.capital],
    ['Población', Number.isFinite(poblacion) ? TN.numero(poblacion) : pendiente],
    ['Región', [regionES(p.region), subregionES(p.subregion)].filter(Boolean).join(' · ')],
    ['Superficie', p.area ? `${TN.numero(p.area)} km²` : '—'],
    ['Idiomas', idiomas ?? pendiente],
    ['Moneda', monedas ?? pendiente],
    ['Zona horaria', zonas ?? pendiente],
    ['Países vecinos', vecinos === null ? pendiente : String(vecinos || 'Ninguno')],
  ];

  return `
    <div class="detail-head">
      ${p.bandera
        ? `<img src="${TN.escapeHTML(p.bandera)}" alt="Bandera de ${TN.escapeHTML(p.nombre)}"
                data-emoji="${TN.escapeHTML(p.emoji)}">`
        : `<span class="flag-emoji flag-emoji-lg" aria-hidden="true">${TN.escapeHTML(p.emoji)}</span>`}
      <div>
        <h2 id="d-nombre">${TN.escapeHTML(p.nombre)}</h2>
        <p class="sub">${TN.escapeHTML(p.oficial)}</p>
      </div>
    </div>

    <dl class="data-list">
      ${filas.map(([k, v]) => `
        <div><dt>${TN.escapeHTML(k)}</dt><dd>${TN.escapeHTML(v)}</dd></div>
      `).join('')}
    </dl>

    <div class="modal-actions">
      ${p.capital !== '—'
        ? `<a class="btn btn-primary" href="clima.html?ciudad=${encodeURIComponent(p.capital)}">Ver clima de ${TN.escapeHTML(p.capital)}</a>`
        : ''}
      ${mapa ? `<a class="btn btn-ghost" href="${TN.escapeHTML(mapa)}" target="_blank" rel="noopener">Abrir en el mapa</a>` : ''}
    </div>
  `;
}

function cerrarDetalle() {
  document.getElementById('detalle').classList.remove('open');
  document.body.style.overflow = '';
}

/* ---------------------------------------------------------------------
   Eventos
   --------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  const campoQ = document.getElementById('q');
  const selReg = document.getElementById('region');
  const selOrd = document.getElementById('orden');
  const capa   = document.getElementById('detalle');
  const cont   = document.getElementById('paises-cont');

  /* La búsqueda espera 200 ms: se filtra al dejar de escribir. */
  let reloj;
  campoQ.addEventListener('input', () => {
    clearTimeout(reloj);
    reloj = setTimeout(() => { estado.filtro.texto = campoQ.value; pintar(); }, 200);
  });

  selReg.addEventListener('change', () => { estado.filtro.region = selReg.value; pintar(); });
  selOrd.addEventListener('change', () => { estado.filtro.orden  = selOrd.value; pintar(); });

  /* Delegación: un solo escucha para todas las tarjetas, aunque la
     rejilla se vuelva a pintar. */
  cont.addEventListener('click', (e) => {
    const tarjeta = e.target.closest('.country-card');
    if (tarjeta?.dataset.codigo) abrirDetalle(tarjeta.dataset.codigo);
  });
  cont.addEventListener('error', banderaDeRespaldo, true);
  capa.addEventListener('error', banderaDeRespaldo, true);

  document.getElementById('d-cerrar').addEventListener('click', cerrarDetalle);
  capa.addEventListener('click', (e) => { if (e.target === capa) cerrarDetalle(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && capa.classList.contains('open')) cerrarDetalle();
  });

  cargarPaises();
});
