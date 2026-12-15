// Punto de entrada: configuración del lienzo, ciclo de juego, entrada táctil
// e interfaz (portada, contador y diálogos).

import { ANCHO, ALTO, PLAZA, CASAS } from './datos.js';
import { crearProtagonista } from './sprites.js';
import {
  crearFondo, crearNevada, dibujarEstrellas, dibujarCasa, dibujarPino,
  dibujarFarol, dibujarArbol, altoTecho, PINOS, FAROLES,
} from './pueblo.js';

const VELOCIDAD = 40; // píxeles lógicos por segundo
const CLAVE_PROGRESO = 'navidad-casas-visitadas';
const ARBOL = { x: 90, y: 296 };

// --- Lienzos -----------------------------------------------------------------

const lienzo = document.getElementById('lienzo');
const g = lienzo.getContext('2d');
const contenedor = document.getElementById('juego');

// La escena se compone a resolución lógica y luego se amplía sin suavizado.
const bajo = document.createElement('canvas');
bajo.width = ANCHO;
bajo.height = ALTO;
const p = bajo.getContext('2d');

let escala = 1;

function ajustarTamano() {
  const ratio = Math.min(window.innerWidth / ANCHO, window.innerHeight / ALTO);
  const anchoCss = Math.floor(ANCHO * ratio);
  const altoCss = Math.floor(ALTO * ratio);
  contenedor.style.width = `${anchoCss}px`;
  contenedor.style.height = `${altoCss}px`;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  lienzo.width = Math.round(anchoCss * dpr);
  lienzo.height = Math.round(altoCss * dpr);
  escala = lienzo.width / ANCHO;
}

window.addEventListener('resize', ajustarTamano);
ajustarTamano();

const fondo = crearFondo();
const nevada = crearNevada(70);
const sprites = crearProtagonista();

// --- Progreso ----------------------------------------------------------------

// El almacenamiento local puede no existir (modo privado, iframes con
// restricciones); en ese caso el juego sigue funcionando sin guardar.
function leerProgreso() {
  try {
    return new Set(JSON.parse(localStorage.getItem(CLAVE_PROGRESO)) || []);
  } catch {
    return new Set();
  }
}

function guardarProgreso() {
  try {
    localStorage.setItem(CLAVE_PROGRESO, JSON.stringify([...visitadas]));
  } catch {
    /* sin almacenamiento disponible */
  }
}

const visitadas = leerProgreso();

// --- Personaje -----------------------------------------------------------------

const pj = {
  x: PLAZA.x,
  y: PLAZA.y,
  dir: 'abajo',
  ruta: [],
  destino: null, // objeto casa o 'plaza'
  en: null, // id de la casa donde está, o null si está en la plaza
  reloj: 0,
  cuadro: 0,
};

function casaPorId(id) {
  return CASAS.find((c) => c.id === id);
}

// Ruta desde la ubicación actual hasta la plaza (sin incluir el punto actual).
function rutaHaciaPlaza() {
  if (!pj.en) return [];
  return casaPorId(pj.en).camino.slice(0, -1).reverse();
}

function irA(casa) {
  if (pj.ruta.length) return;
  if (pj.en === casa.id) {
    abrirDialogo(casa);
    return;
  }
  pj.ruta = [...rutaHaciaPlaza(), ...casa.camino.slice(1)];
  pj.destino = casa;
  pj.en = null;
  actualizarPista();
}

function volverAPlaza() {
  if (pj.ruta.length || !pj.en) return;
  pj.ruta = rutaHaciaPlaza();
  pj.destino = 'plaza';
  pj.en = null;
  actualizarPista();
}

function llegar() {
  if (pj.destino === 'plaza') {
    pj.dir = 'abajo';
  } else if (pj.destino) {
    const casa = pj.destino;
    pj.en = casa.id;
    pj.dir = 'arriba';
    visitadas.add(casa.id);
    guardarProgreso();
    actualizarContador();
    abrirDialogo(casa);
  }
  pj.destino = null;
  actualizarPista();
}

function actualizarPersonaje(dt) {
  if (!pj.ruta.length) {
    pj.cuadro = 0;
    return;
  }
  const objetivo = pj.ruta[0];
  const dx = objetivo.x - pj.x;
  const dy = objetivo.y - pj.y;
  const distancia = Math.hypot(dx, dy);
  const paso = VELOCIDAD * dt;

  if (distancia > 0.01) {
    pj.dir = Math.abs(dx) > Math.abs(dy)
      ? (dx > 0 ? 'derecha' : 'izquierda')
      : (dy > 0 ? 'abajo' : 'arriba');
  }

  if (distancia <= paso) {
    pj.x = objetivo.x;
    pj.y = objetivo.y;
    pj.ruta.shift();
    if (!pj.ruta.length) llegar();
  } else {
    pj.x += (dx / distancia) * paso;
    pj.y += (dy / distancia) * paso;
  }

  pj.reloj += dt;
  if (pj.reloj > 0.16) {
    pj.reloj = 0;
    pj.cuadro ^= 1;
  }
}

function dibujarPersonaje() {
  const sprite = sprites[pj.dir][pj.cuadro];
  const x = Math.round(pj.x);
  const y = Math.round(pj.y);
  p.fillStyle = 'rgba(60,80,130,0.35)';
  p.fillRect(x - 4, y - 1, 8, 2);
  p.drawImage(sprite, x - (sprite.width >> 1), y - sprite.height);
}

// --- Dibujo ------------------------------------------------------------------

function dibujarEscena(t) {
  p.drawImage(fondo, 0, 0);
  dibujarEstrellas(p, t);

  // Todo lo que tiene base en el suelo se ordena por su coordenada y para
  // que lo que está más abajo en pantalla quede por delante.
  const objetos = [
    ...CASAS.map((c) => ({ y: c.y + c.h, dibujar: () => dibujarCasa(p, c, t) })),
    ...PINOS.map((o) => ({ y: o.y, dibujar: () => dibujarPino(p, o.x, o.y) })),
    ...FAROLES.map((o) => ({ y: o.y, dibujar: () => dibujarFarol(p, o.x, o.y, t) })),
    { y: ARBOL.y, dibujar: () => dibujarArbol(p, ARBOL.x, ARBOL.y, t) },
    { y: pj.y, dibujar: dibujarPersonaje },
  ];
  objetos.sort((a, b) => a.y - b.y).forEach((o) => o.dibujar());

  nevada.dibujar(p);
}

// Las etiquetas se dibujan sobre el lienzo final a resolución completa para
// que el texto se lea nítido en pantallas de alta densidad.
function dibujarEtiquetas(t) {
  g.setTransform(escala, 0, 0, escala, 0, 0);
  g.font = '600 7px "Pixelify Sans", monospace';
  g.textAlign = 'center';
  g.textBaseline = 'middle';

  CASAS.forEach((c) => {
    const visitada = visitadas.has(c.id);
    const texto = visitada ? `♥ ${c.etiqueta}` : c.etiqueta;
    const cx = c.x + c.w / 2;
    const flota = pj.destino === c ? Math.sin(t * 6) * 1.2 : 0;
    const cy = c.y - altoTecho(c) - 6 + flota;
    const ancho = g.measureText(texto).width + 8;

    g.fillStyle = 'rgba(14,20,44,0.78)';
    g.beginPath();
    g.roundRect(cx - ancho / 2, cy - 5.5, ancho, 11, 3);
    g.fill();
    if (pj.destino === c) {
      g.strokeStyle = '#ffd23f';
      g.lineWidth = 0.8;
      g.stroke();
    }
    g.fillStyle = visitada ? '#ffd6dc' : '#fff4e0';
    g.fillText(texto, cx, cy + 0.5);
  });

  g.setTransform(1, 0, 0, 1, 0, 0);
}

// --- Ciclo principal ---------------------------------------------------------------

let anterior = performance.now();

function ciclo(ahora) {
  // Se limita el paso de tiempo para evitar saltos al volver de otra pestaña.
  const dt = Math.min((ahora - anterior) / 1000, 0.05);
  anterior = ahora;
  const t = ahora / 1000;

  actualizarPersonaje(dt);
  nevada.actualizar(dt);
  dibujarEscena(t);

  g.imageSmoothingEnabled = false;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(bajo, 0, 0, lienzo.width, lienzo.height);
  dibujarEtiquetas(t);

  requestAnimationFrame(ciclo);
}

requestAnimationFrame(ciclo);

// --- Entrada táctil ------------------------------------------------------------

function aCoordenadasLogicas(evento) {
  const r = lienzo.getBoundingClientRect();
  return {
    x: ((evento.clientX - r.left) / r.width) * ANCHO,
    y: ((evento.clientY - r.top) / r.height) * ALTO,
  };
}

// Zona táctil generosa: incluye techo, etiqueta y un margen alrededor, porque
// en el celular las casas ocupan poco espacio físico.
function casaEn(x, y) {
  return CASAS.find((c) => {
    const arriba = c.y - altoTecho(c) - 12;
    return x >= c.x - 8 && x <= c.x + c.w + 8 && y >= arriba && y <= c.y + c.h + 6;
  });
}

lienzo.addEventListener('pointerdown', (e) => {
  if (!portada.hidden || !dialogo.hidden) return;
  const { x, y } = aCoordenadasLogicas(e);
  const casa = casaEn(x, y);
  if (casa) {
    irA(casa);
  } else if (Math.hypot(x - ARBOL.x, y - 266) < 42) {
    volverAPlaza();
  }
});

// --- Interfaz ----------------------------------------------------------------

const portada = document.getElementById('portada');
const dialogo = document.getElementById('dialogo');
const dlgTitulo = document.getElementById('dlg-titulo');
const dlgMiembros = document.getElementById('dlg-miembros');
const contador = document.getElementById('contador');
const pista = document.getElementById('pista');

function actualizarContador() {
  contador.textContent = `Casas visitadas: ${visitadas.size} de ${CASAS.length}`;
}

function actualizarPista() {
  if (pj.ruta.length) {
    pista.textContent = 'Caminando…';
  } else if (visitadas.size === CASAS.length) {
    pista.textContent = '¡Visitaste las tres casas!';
  } else if (pj.en) {
    pista.textContent = 'Toca otra casa o el árbol para volver';
  } else {
    pista.textContent = 'Toca una casa para ir';
  }
}

function abrirDialogo(casa) {
  dlgTitulo.textContent = casa.titulo;
  dlgMiembros.replaceChildren(
    ...casa.miembros.map((nombre) => {
      const li = document.createElement('li');
      li.textContent = nombre;
      return li;
    }),
  );
  dialogo.hidden = false;
  document.getElementById('dlg-volver').focus();
}

function cerrarDialogo() {
  dialogo.hidden = true;
}

document.getElementById('empezar').addEventListener('click', () => {
  portada.hidden = true;
});

document.getElementById('dlg-volver').addEventListener('click', () => {
  cerrarDialogo();
  volverAPlaza();
});

document.getElementById('dlg-quedarse').addEventListener('click', cerrarDialogo);

document.getElementById('reiniciar').addEventListener('click', () => {
  visitadas.clear();
  guardarProgreso();
  actualizarContador();
  actualizarPista();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !dialogo.hidden) cerrarDialogo();
});

actualizarContador();
actualizarPista();
