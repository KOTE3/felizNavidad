// Rompecabezas "Abre paso": cajas de regalo bloquean el camino nevado y hay
// que deslizarlas, arrastrándolas con el dedo a lo largo de su eje, hasta
// que el trineo de la protagonista pueda subir hasta la puerta de la casa.

import { ANCHO, ALTO } from '../datos.js';
import { TAM, ocupacion, rangoMovimiento, aplicar, resuelto, resolver } from './regalos-logica.js';
import { NIVELES_REGALOS } from './regalos-niveles.js';

const COLORES = [
  { caja: '#d6283a', sombra: '#a51c2c', cinta: '#ffd23f' },
  { caja: '#2e8b4a', sombra: '#1f6636', cinta: '#f4f1e6' },
  { caja: '#3a78d6', sombra: '#2a5aa3', cinta: '#ffd23f' },
  { caja: '#f2c13f', sombra: '#c99a20', cinta: '#d6283a' },
  { caja: '#9b59c9', sombra: '#743d9c', cinta: '#f4f1e6' },
  { caja: '#ef7fa2', sombra: '#d25f86', cinta: '#ffffff' },
  { caja: '#2bb3a8', sombra: '#1d8a81', cinta: '#ffd23f' },
];

const PAUSA_VICTORIA = 1.6;
const VELOCIDAD_AJUSTE = 14; // factor de suavizado del encaje en la celda

function convertir(nivel) {
  return nivel.map(([f, c, largo, eje]) => ({ f, c, largo, eje }));
}

export function crearRompecabezasRegalos({ niveles, colorTecho, sprites, alCambiarNivel, alResolver }) {
  let indice = 0;
  let inicial = null;
  let piezas = null;
  let tiempo = 0;
  let ganado = false;
  let relojVictoria = 0;
  let arrastre = null; // { i, origen, min, max, px }
  let visual = []; // desplazamiento residual en píxeles para animar el encaje
  let sugerencia = null; // { i, signo, hasta }

  const geo = { celda: 24, x: 0, y: 108 };
  geo.x = Math.floor((ANCHO - geo.celda * TAM) / 2);

  function prepararNivel() {
    const grupo = NIVELES_REGALOS[niveles[indice].grupo];
    inicial = convertir(grupo[Math.floor(Math.random() * grupo.length)]);
    reiniciarNivel();
    alCambiarNivel?.(indice + 1, niveles.length);
  }

  function reiniciarNivel() {
    piezas = inicial.map((p) => ({ ...p }));
    visual = piezas.map(() => 0);
    arrastre = null;
    sugerencia = null;
    ganado = false;
  }

  function piezaEn(x, y) {
    const c = Math.floor((x - geo.x) / geo.celda);
    const f = Math.floor((y - geo.y) / geo.celda);
    if (f < 0 || c < 0 || f >= TAM || c >= TAM) return -1;
    return ocupacion(piezas)[f][c];
  }

  // --- Dibujo ---------------------------------------------------------------

  function dibujarFondo(p) {
    p.fillStyle = '#0f1838';
    p.fillRect(0, 0, ANCHO, ALTO);
    p.fillStyle = '#131f43';
    for (let y = 0; y < ALTO; y += 8) p.fillRect(0, y, ANCHO, 4);
    for (let i = 0; i < 40; i++) {
      const x = (i * 53 + Math.floor(tiempo * (6 + (i % 5)))) % ANCHO;
      const y = (i * 97 + Math.floor(tiempo * (10 + (i % 7)) * 1.3)) % ALTO;
      p.fillStyle = 'rgba(255,255,255,0.5)';
      p.fillRect(x, y, 1, 1);
    }
  }

  function columnaSalida() {
    return piezas[0].c;
  }

  function dibujarTablero(p) {
    const lado = geo.celda * TAM;
    // Cerca de madera alrededor, con una abertura frente a la puerta.
    p.fillStyle = '#7a5236';
    p.fillRect(geo.x - 4, geo.y - 4, lado + 8, lado + 8);
    p.fillStyle = '#5b3a24';
    for (let k = 0; k < lado + 8; k += 6) {
      p.fillRect(geo.x - 4 + k, geo.y - 4, 2, 4);
      p.fillRect(geo.x - 4 + k, geo.y + lado, 2, 4);
    }
    const sx = geo.x + columnaSalida() * geo.celda;
    p.fillStyle = '#e8eff8';
    p.fillRect(sx, geo.y - 4, geo.celda, 4);

    for (let f = 0; f < TAM; f++) {
      for (let c = 0; c < TAM; c++) {
        p.fillStyle = (f + c) % 2 ? '#e3ebf6' : '#edf3fa';
        p.fillRect(geo.x + c * geo.celda, geo.y + f * geo.celda, geo.celda, geo.celda);
      }
    }
    // Huellas que marcan la ruta del trineo hacia la puerta.
    p.fillStyle = '#c9d5e8';
    for (let f = 0; f < TAM; f++) {
      const y = geo.y + f * geo.celda + 10;
      p.fillRect(sx + 7, y, 2, 3);
      p.fillRect(sx + geo.celda - 9, y + 6, 2, 3);
    }
  }

  function dibujarCasita(p) {
    const cx = geo.x + columnaSalida() * geo.celda + Math.floor(geo.celda / 2);
    const base = geo.y - 5;
    p.fillStyle = '#b9cbe3';
    p.fillRect(cx - 10, base - 14, 20, 14);
    for (let i = 0; i < 10; i++) {
      p.fillStyle = i >= 8 ? '#f4f8fd' : colorTecho;
      p.fillRect(cx - 12 + i, base - 15 - i, 24 - i * 2, 1);
    }
    p.fillStyle = '#ffd36e';
    p.fillRect(cx - 8, base - 11, 3, 3);
    p.fillRect(cx + 5, base - 11, 3, 3);
    p.fillStyle = ganado ? '#ffe7a8' : '#6b3f2a';
    p.fillRect(cx - 3, base - 9, 6, 9);
  }

  function posicionPieza(i) {
    const pz = piezas[i];
    let dx = 0;
    let dy = 0;
    const extra = arrastre && arrastre.i === i ? arrastre.px : visual[i];
    if (pz.eje === 'h') dx = extra;
    else dy = extra;
    return {
      x: geo.x + pz.c * geo.celda + Math.round(dx),
      y: geo.y + pz.f * geo.celda + Math.round(dy),
      w: pz.eje === 'h' ? pz.largo * geo.celda : geo.celda,
      h: pz.eje === 'v' ? pz.largo * geo.celda : geo.celda,
    };
  }

  function dibujarRegalo(p, i) {
    const { x, y, w, h } = posicionPieza(i);
    const col = COLORES[(i - 1) % COLORES.length];
    p.fillStyle = 'rgba(40,60,100,0.25)';
    p.fillRect(x + 3, y + h - 2, w - 4, 2);
    p.fillStyle = col.sombra;
    p.fillRect(x + 2, y + 2, w - 4, h - 4);
    p.fillStyle = col.caja;
    p.fillRect(x + 2, y + 2, w - 4, h - 7);
    // Tapa con borde más claro.
    p.fillStyle = 'rgba(255,255,255,0.25)';
    p.fillRect(x + 2, y + 2, w - 4, 1);
    // Cinta en cruz y moño al centro.
    const mx = x + Math.floor(w / 2);
    const my = y + Math.floor(h / 2);
    p.fillStyle = col.cinta;
    p.fillRect(mx - 1, y + 2, 3, h - 4);
    p.fillRect(x + 2, my - 1, w - 4, 3);
    p.fillRect(mx - 5, my - 3, 4, 3);
    p.fillRect(mx + 2, my - 3, 4, 3);
    p.fillStyle = 'rgba(0,0,0,0.2)';
    p.fillRect(mx - 1, my - 1, 3, 1);

    if (sugerencia && sugerencia.i === i) {
      const a = 0.5 + 0.5 * Math.sin(tiempo * 10);
      p.strokeStyle = `rgba(255,210,63,${a.toFixed(2)})`;
      p.lineWidth = 2;
      p.strokeRect(x + 1, y + 1, w - 2, h - 2);
    }
  }

  function dibujarTrineo(p) {
    let { x, y, w, h } = posicionPieza(0);
    let alfa = 1;
    if (ganado) {
      // Sale por la abertura de la cerca y se desvanece al entrar.
      const k = Math.min(relojVictoria / 0.9, 1);
      y -= Math.round(k * 14);
      alfa = 1 - k * k;
    }
    p.save();
    p.globalAlpha = alfa;
    // Patines.
    p.fillStyle = '#8a5a33';
    p.fillRect(x + 3, y + 6, 2, h - 8);
    p.fillRect(x + w - 5, y + 6, 2, h - 8);
    p.fillRect(x + 3, y + 4, 4, 2);
    p.fillRect(x + w - 7, y + 4, 4, 2);
    // Asiento de tablas rojas.
    p.fillStyle = '#c23b3b';
    p.fillRect(x + 5, y + 14, w - 10, h - 20);
    p.fillStyle = '#8b2430';
    for (let k = y + 18; k < y + h - 6; k += 5) p.fillRect(x + 5, k, w - 10, 1);
    // La protagonista de espaldas, mirando hacia la casa.
    const sprite = sprites.arriba[0];
    p.drawImage(sprite, x + Math.floor((w - sprite.width) / 2), y + h - sprite.height - 10);
    p.restore();

    if (sugerencia && sugerencia.i === 0) {
      const a = 0.5 + 0.5 * Math.sin(tiempo * 10);
      p.strokeStyle = `rgba(255,210,63,${a.toFixed(2)})`;
      p.lineWidth = 2;
      p.strokeRect(x + 1, y + 1, w - 2, h - 2);
    }
  }

  function dibujarFlecha(p) {
    if (!sugerencia) return;
    const { x, y, w, h } = posicionPieza(sugerencia.i);
    const pz = piezas[sugerencia.i];
    const s = sugerencia.signo;
    const pulso = Math.round(1 + Math.sin(tiempo * 10) * 1.5);
    p.fillStyle = '#ffd23f';
    if (pz.eje === 'h') {
      const cx = s > 0 ? x + w + 2 + pulso : x - 3 - pulso;
      const cy = y + Math.floor(h / 2);
      for (let i = 0; i < 3; i++) p.fillRect(cx + s * i, cy - (2 - i), 1, 5 - i * 2);
    } else {
      const cx = x + Math.floor(w / 2);
      const cy = s > 0 ? y + h + 2 + pulso : y - 3 - pulso;
      for (let i = 0; i < 3; i++) p.fillRect(cx - (2 - i), cy + s * i, 5 - i * 2, 1);
    }
  }

  return {
    titulo: 'Abre paso',
    ayuda: 'Arrastra los regalos por su lado largo para despejar el camino y que el trineo llegue a la puerta.',

    iniciar() {
      indice = 0;
      tiempo = 0;
      prepararNivel();
    },

    actualizar(dt) {
      tiempo += dt;
      // Las piezas soltadas a mitad de celda se encajan suavemente.
      visual = visual.map((v) => (Math.abs(v) < 0.3 ? 0 : v * Math.max(0, 1 - dt * VELOCIDAD_AJUSTE)));
      if (sugerencia && tiempo > sugerencia.hasta) sugerencia = null;
      if (ganado) {
        relojVictoria += dt;
        if (relojVictoria >= PAUSA_VICTORIA) {
          if (indice < niveles.length - 1) {
            indice++;
            prepararNivel();
          } else {
            ganado = false;
            alResolver?.();
          }
        }
      }
    },

    dibujar(p) {
      dibujarFondo(p);
      dibujarTablero(p);
      dibujarCasita(p);
      for (let i = 1; i < piezas.length; i++) dibujarRegalo(p, i);
      dibujarTrineo(p);
      dibujarFlecha(p);
    },

    // --- Arrastre ------------------------------------------------------------

    presionar(x, y) {
      if (ganado) return;
      const i = piezaEn(x, y);
      if (i < 0) return;
      const { min, max } = rangoMovimiento(piezas, i);
      arrastre = { i, origen: piezas[i].eje === 'h' ? x : y, min, max, px: visual[i] };
      visual[i] = 0;
    },

    arrastrar(x, y) {
      if (!arrastre) return;
      const pos = piezas[arrastre.i].eje === 'h' ? x : y;
      const px = pos - arrastre.origen;
      arrastre.px = Math.max(arrastre.min * geo.celda, Math.min(arrastre.max * geo.celda, px));
    },

    soltar() {
      if (!arrastre) return;
      const { i, px } = arrastre;
      const delta = Math.round(px / geo.celda);
      arrastre = null;
      if (delta !== 0) {
        piezas = aplicar(piezas, i, delta);
        sugerencia = null;
        try {
          navigator.vibrate?.(8);
        } catch {
          /* vibración no disponible */
        }
      }
      // El residuo se anima hasta cero para que la pieza encaje en su celda.
      visual[i] = px - delta * geo.celda;
      if (resuelto(piezas)) {
        ganado = true;
        relojVictoria = 0;
      }
    },

    // Marca la pieza que conviene mover y hacia dónde, según una solución óptima.
    pista() {
      if (ganado || arrastre) return;
      const sol = resolver(piezas);
      if (!sol || !sol.primero) return;
      sugerencia = { i: sol.primero.i, signo: Math.sign(sol.primero.delta), hasta: tiempo + 2.5 };
    },

    reiniciar() {
      if (ganado) return;
      reiniciarNivel();
    },
  };
}
