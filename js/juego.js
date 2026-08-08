/* =====================================================================
   juego.js  ·  Memorama
   Módulo: Datos y APIs

   API pública: Deck of Cards — https://deckofcardsapi.com (sin llave)

   Se usan tres endpoints, y la baraja vive en el servidor: cada partida
   pide cartas reales a un mazo que la API mantiene entre peticiones.

     1. /api/deck/new/shuffle/?deck_count=1   crea y baraja un mazo
     2. /api/deck/{id}/draw/?count=N          reparte N cartas
     3. /api/deck/{id}/shuffle/               vuelve a barajar cuando
                                              se acaban las cartas

   El identificador del mazo se guarda en localStorage, así que al
   recargar la página se sigue jugando con la misma baraja hasta que se
   agota.

   Si la API no responde (pasó con restcountries en esta misma práctica),
   entra una baraja local de respaldo y el juego continúa igual. El
   reverso de las cartas siempre es local, para que combine con el sitio.
   ===================================================================== */

'use strict';

const API_BARAJA  = 'https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=1';
const API_REPARTO = (id, n) => `https://deckofcardsapi.com/api/deck/${encodeURIComponent(id)}/draw/?count=${n}`;
const API_BARAJAR = (id) => `https://deckofcardsapi.com/api/deck/${encodeURIComponent(id)}/shuffle/`;

const REVERSO   = 'img/carta-reverso.svg';
const MAZO_KEY  = 'tn_mazo';
const RECORD_KEY = (pares) => `tn_memorama_record_${pares}`;

/* Baraja local de respaldo: los mismos códigos que usa la API. */
const RESPALDO = ['AS', 'KH', 'QD', 'JC', '0S', '9H', '8D', '7C', '6S', '5H', '4D', '3C']
  .map((code) => ({ code, image: `img/carta-${code}.svg` }));

const NOMBRE_PALO  = { S: 'espadas', H: 'corazones', D: 'diamantes', C: 'tréboles' };
const NOMBRE_VALOR = {
  A: 'as', K: 'rey', Q: 'reina', J: 'joto', 0: 'diez',
  9: 'nueve', 8: 'ocho', 7: 'siete', 6: 'seis', 5: 'cinco', 4: 'cuatro', 3: 'tres', 2: 'dos',
};

/* Nombre legible de una carta, para el lector de pantalla. */
function nombreCarta(code) {
  const valor = NOMBRE_VALOR[code[0]] || code[0];
  const palo  = NOMBRE_PALO[code[code.length - 1]] || '';
  return `${valor} de ${palo}`;
}

const juego = {
  pares: 8,
  cartas: [],          // { id, code, image, resuelta }
  volteadas: [],       // ids de las cartas boca arriba
  movimientos: 0,
  aciertos: 0,
  bloqueado: true,
  inicio: null,
  reloj: null,
  fuenteLocal: false,
};

/* ---------------------------------------------------------------------
   Reparto de cartas
   --------------------------------------------------------------------- */

/* Devuelve N cartas distintas. Intenta la API y, si falla, usa la
   baraja local. Nunca lanza: el juego siempre puede empezar. */
async function repartir(cantidad) {
  try {
    let mazo = localStorage.getItem(MAZO_KEY);

    if (!mazo) {
      const nuevo = await fetchJSON(API_BARAJA, { timeout: 10000 });
      if (!nuevo?.deck_id) throw new Error('la API no devolvió un mazo');
      mazo = nuevo.deck_id;
      localStorage.setItem(MAZO_KEY, mazo);
    }

    let reparto = await fetchJSON(API_REPARTO(mazo, cantidad), { timeout: 10000 });

    /* Si ya no quedan cartas suficientes, se vuelve a barajar el mismo
       mazo y se reparte otra vez. */
    if (!reparto?.success || (reparto.cards || []).length < cantidad) {
      await fetchJSON(API_BARAJAR(mazo), { timeout: 10000 });
      reparto = await fetchJSON(API_REPARTO(mazo, cantidad), { timeout: 10000 });
    }

    const cartas = (reparto.cards || []).map((c) => ({ code: c.code, image: c.image }));
    if (cartas.length < cantidad) throw new Error('la baraja se quedó sin cartas');

    juego.fuenteLocal = false;
    return { cartas, restantes: reparto.remaining };

  } catch (falla) {
    console.warn('[memorama] la API no respondió, se usa la baraja local', falla);
    localStorage.removeItem(MAZO_KEY);   // el mazo pudo haber caducado
    juego.fuenteLocal = true;

    const local = [...RESPALDO];
    mezclar(local);
    return { cartas: local.slice(0, cantidad), restantes: null };
  }
}

/* Mezcla en el lugar (Fisher-Yates). */
function mezclar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

/* ---------------------------------------------------------------------
   Partida
   --------------------------------------------------------------------- */
async function nuevaPartida() {
  const tablero = document.getElementById('j-tablero');
  const estado  = document.getElementById('j-estado');

  detenerReloj();
  juego.bloqueado = true;
  juego.volteadas = [];
  juego.movimientos = 0;
  juego.aciertos = 0;
  juego.inicio = null;

  estado.textContent = 'Repartiendo cartas…';
  tablero.style.setProperty('--cols', juego.pares >= 10 ? 5 : 4);
  tablero.innerHTML = Array.from({ length: juego.pares * 2 },
    () => '<div class="skeleton carta-hueco"></div>').join('');

  const { cartas, restantes } = await repartir(juego.pares);

  /* Cada carta se duplica para formar los pares, y se revuelve todo. */
  juego.cartas = mezclar(
    cartas.flatMap((c, i) => [
      { id: `${i}a`, ...c, resuelta: false },
      { id: `${i}b`, ...c, resuelta: false },
    ])
  );

  pintarTablero();
  actualizarMarcador();
  mostrarRecord();

  document.getElementById('j-fuente').textContent = juego.fuenteLocal
    ? 'Fuente: baraja local de respaldo'
    : 'Fuente: API Deck of Cards';

  estado.textContent = juego.fuenteLocal
    ? 'La API no respondió: se juega con la baraja local.'
    : `Baraja del servidor · ${TN.numero(restantes)} cartas restantes`;

  juego.bloqueado = false;
}

function pintarTablero() {
  const tablero = document.getElementById('j-tablero');
  /* 10 pares se ven mejor en 5 columnas; 6 y 8 pares, en 4. */
  tablero.style.setProperty('--cols', juego.pares >= 10 ? 5 : 4);
  tablero.innerHTML = juego.cartas.map((c) => `
    <button class="carta" type="button" data-id="${TN.escapeHTML(c.id)}"
            aria-label="Carta boca abajo">
      <span class="carta-inner">
        <span class="cara-reverso">
          <img src="${REVERSO}" alt="" width="200" height="280">
        </span>
        <span class="cara-frente">
          <img src="${TN.escapeHTML(c.image)}" alt="" width="200" height="280"
               loading="lazy" data-code="${TN.escapeHTML(c.code)}">
        </span>
      </span>
    </button>
  `).join('');
}

/* Si la imagen de una carta no carga, se pone la equivalente local. */
function imagenDeRespaldo(e) {
  const img = e.target;
  if (img.tagName !== 'IMG' || !img.dataset.code) return;
  const local = RESPALDO.find((c) => c.code === img.dataset.code);
  img.src = local ? local.image : REVERSO;
  delete img.dataset.code;   // evita un bucle si la local tampoco carga
}

/* ---------------------------------------------------------------------
   Jugada
   --------------------------------------------------------------------- */
function voltear(id) {
  if (juego.bloqueado) return;

  const carta = juego.cartas.find((c) => c.id === id);
  if (!carta || carta.resuelta || juego.volteadas.includes(id)) return;

  if (!juego.inicio) iniciarReloj();

  juego.volteadas.push(id);
  pintarCarta(carta, true);

  if (juego.volteadas.length < 2) return;

  juego.movimientos++;
  actualizarMarcador();

  const [a, b] = juego.volteadas.map((x) => juego.cartas.find((c) => c.id === x));

  if (a.code === b.code) {
    a.resuelta = b.resuelta = true;
    juego.aciertos++;
    juego.volteadas = [];
    [a, b].forEach((c) => document.querySelector(`.carta[data-id="${c.id}"]`)?.classList.add('resuelta'));
    actualizarMarcador();
    if (juego.aciertos === juego.pares) terminar();
    return;
  }

  /* No coinciden: se dejan ver un momento y se voltean de nuevo. */
  juego.bloqueado = true;
  setTimeout(() => {
    [a, b].forEach((c) => pintarCarta(c, false));
    juego.volteadas = [];
    juego.bloqueado = false;
  }, 800);
}

function pintarCarta(carta, bocaArriba) {
  const el = document.querySelector(`.carta[data-id="${carta.id}"]`);
  if (!el) return;
  el.classList.toggle('volteada', bocaArriba);
  el.setAttribute('aria-label', bocaArriba ? nombreCarta(carta.code) : 'Carta boca abajo');
}

/* ---------------------------------------------------------------------
   Reloj y marcador
   --------------------------------------------------------------------- */
const comoReloj = (segundos) =>
  `${String(Math.floor(segundos / 60)).padStart(2, '0')}:${String(segundos % 60).padStart(2, '0')}`;

function iniciarReloj() {
  juego.inicio = Date.now();
  juego.reloj = setInterval(() => {
    document.getElementById('j-tiempo').textContent = comoReloj(segundosJugados());
  }, 1000);
}

function detenerReloj() {
  clearInterval(juego.reloj);
  juego.reloj = null;
  document.getElementById('j-tiempo').textContent = '00:00';
}

const segundosJugados = () =>
  juego.inicio ? Math.floor((Date.now() - juego.inicio) / 1000) : 0;

function actualizarMarcador() {
  document.getElementById('j-movimientos').textContent = String(juego.movimientos);
  document.getElementById('j-pares').textContent = `${juego.aciertos} / ${juego.pares}`;
}

function leerRecord() {
  try {
    const guardado = localStorage.getItem(RECORD_KEY(juego.pares));
    return guardado ? JSON.parse(guardado) : null;
  } catch {
    return null;
  }
}

function mostrarRecord() {
  const record = leerRecord();
  document.getElementById('j-record').textContent = record
    ? `${record.movimientos} mov · ${comoReloj(record.segundos)}`
    : '—';
}

/* ---------------------------------------------------------------------
   Fin de partida
   --------------------------------------------------------------------- */
function terminar() {
  clearInterval(juego.reloj);
  juego.reloj = null;
  juego.bloqueado = true;

  const segundos = segundosJugados();
  const anterior = leerRecord();
  /* Gana el que use menos movimientos; a igualdad, el más rápido. */
  const esRecord = !anterior
    || juego.movimientos < anterior.movimientos
    || (juego.movimientos === anterior.movimientos && segundos < anterior.segundos);

  if (esRecord) {
    localStorage.setItem(RECORD_KEY(juego.pares),
      JSON.stringify({ movimientos: juego.movimientos, segundos }));
    mostrarRecord();
  }

  document.getElementById('j-fin-texto').textContent =
    `${juego.pares} pares en ${juego.movimientos} movimientos y ${comoReloj(segundos)}.`;
  document.getElementById('j-fin-record').style.display = esRecord ? 'inline-flex' : 'none';
  document.getElementById('j-fin').classList.add('open');

  TN.toast(esRecord ? '¡Nuevo récord!' : '¡Completado!');
}

function cerrarFin() {
  document.getElementById('j-fin').classList.remove('open');
}

/* ---------------------------------------------------------------------
   Eventos
   --------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  const tablero = document.getElementById('j-tablero');
  const fin     = document.getElementById('j-fin');

  tablero.addEventListener('click', (e) => {
    const carta = e.target.closest('.carta');
    if (carta?.dataset.id) voltear(carta.dataset.id);
  });
  tablero.addEventListener('error', imagenDeRespaldo, true);

  document.getElementById('j-nueva').addEventListener('click', nuevaPartida);
  document.getElementById('j-otra').addEventListener('click', () => { cerrarFin(); nuevaPartida(); });
  document.getElementById('j-cerrar').addEventListener('click', cerrarFin);
  fin.addEventListener('click', (e) => { if (e.target === fin) cerrarFin(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fin.classList.contains('open')) cerrarFin();
  });

  document.getElementById('j-dificultad').addEventListener('change', (e) => {
    juego.pares = Number(e.target.value) || 8;
    nuevaPartida();
  });

  nuevaPartida();
});
