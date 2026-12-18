// Dibujo del pueblo nevado. Todo se pinta sobre un lienzo de baja resolución
// (ANCHO x ALTO) con coordenadas enteras, de modo que al escalarlo sin
// suavizado cada píxel lógico conserve bordes nítidos.

import { ANCHO, ALTO, HORIZONTE, CASAS, PINOS, FAROLES } from './datos.js';

const NIEVE_CLARA = '#f4f8fd';

// Generador pseudoaleatorio con semilla: la decoración debe ser idéntica en
// cada carga para que el pueblo no "salte" entre sesiones.
function aleatorio(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function circulo(p, cx, cy, r, color) {
  p.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    const ancho = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8));
    p.fillRect(cx - ancho, cy + dy, ancho * 2 + 1, 1);
  }
}

function brillo(p, x, y, radio, color, intensidad) {
  const grad = p.createRadialGradient(x, y, 0, x, y, radio);
  grad.addColorStop(0, `rgba(${color},${intensidad})`);
  grad.addColorStop(1, `rgba(${color},0)`);
  p.save();
  p.globalCompositeOperation = 'lighter';
  p.fillStyle = grad;
  p.fillRect(x - radio, y - radio, radio * 2, radio * 2);
  p.restore();
}

// Altura del techo en función del ancho de la casa; se reutiliza para
// ubicar etiquetas y zonas táctiles.
export function altoTecho(casa) {
  return Math.round((casa.w + 8) * 0.36);
}

// ---------------------------------------------------------------------------
// Fondo estático: cielo, colinas, suelo, caminos y plaza. Se genera una vez.
// ---------------------------------------------------------------------------

function trazarCamino(p, puntos, ancho, alto, color) {
  p.fillStyle = color;
  for (let i = 0; i < puntos.length - 1; i++) {
    const a = puntos[i];
    const b = puntos[i + 1];
    const pasos = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
    for (let s = 0; s <= pasos; s++) {
      const x = Math.round(a.x + ((b.x - a.x) * s) / pasos);
      const y = Math.round(a.y + ((b.y - a.y) * s) / pasos);
      p.fillRect(x - (ancho >> 1), y - (alto >> 1), ancho, alto);
    }
  }
}

function elipse(p, cx, cy, rx, ry, color) {
  p.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy++) {
    const ancho = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry)));
    p.fillRect(cx - ancho, cy + dy, ancho * 2 + 1, 1);
  }
}

export function crearFondo() {
  const lienzo = document.createElement('canvas');
  lienzo.width = ANCHO;
  lienzo.height = ALTO;
  const p = lienzo.getContext('2d');
  const rnd = aleatorio(24);

  // Cielo por franjas, imitando un degradado de paleta limitada.
  const franjas = ['#0b1230', '#0f1838', '#131f43', '#18274f', '#1e305c'];
  franjas.forEach((color, i) => {
    p.fillStyle = color;
    p.fillRect(0, i * 10, ANCHO, 10);
  });

  // Luna con cráteres.
  circulo(p, 148, 18, 8, '#fff3cf');
  circulo(p, 145, 16, 2, '#efdfb2');
  circulo(p, 151, 22, 1, '#efdfb2');

  // Colinas lejanas en dos capas.
  for (let x = 0; x < ANCHO; x++) {
    const lejos = HORIZONTE - 9 - Math.round(3 * Math.sin(x / 13) + 2 * Math.sin(x / 5.3));
    p.fillStyle = '#7f93bd';
    p.fillRect(x, lejos, 1, ALTO - lejos);
    const cerca = HORIZONTE - 3 - Math.round(2 * Math.sin(x / 9 + 1.7));
    p.fillStyle = '#b3c3e0';
    p.fillRect(x, cerca, 1, ALTO - cerca);
  }

  // Suelo nevado con un leve degradado hacia el primer plano.
  const suelo = ['#cfdbee', '#d7e1f1', '#dde6f3', '#e2eaf5'];
  const tramo = Math.ceil((ALTO - HORIZONTE) / suelo.length);
  suelo.forEach((color, i) => {
    p.fillStyle = color;
    p.fillRect(0, HORIZONTE + i * tramo, ANCHO, tramo);
  });

  // Destellos y sombras sueltas en la nieve.
  for (let i = 0; i < 160; i++) {
    const x = Math.floor(rnd() * ANCHO);
    const y = HORIZONTE + 2 + Math.floor(rnd() * (ALTO - HORIZONTE));
    p.fillStyle = rnd() < 0.6 ? '#ffffff' : '#c3cfe4';
    p.fillRect(x, y, 1, 1);
  }

  // Plaza alrededor del árbol.
  elipse(p, 90, 264, 38, 30, '#b8c5db');
  elipse(p, 90, 264, 36, 28, '#cbd5e5');

  // Caminos hacia cada casa: borde y relleno.
  CASAS.forEach((c) => trazarCamino(p, c.camino, 11, 8, '#b8c5db'));
  CASAS.forEach((c) => trazarCamino(p, c.camino, 9, 6, '#cbd5e5'));

  // Huellas sueltas sobre los caminos para dar textura.
  CASAS.forEach((c) => {
    for (let i = 0; i < c.camino.length - 1; i++) {
      const a = c.camino[i];
      const b = c.camino[i + 1];
      const pasos = Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 5);
      for (let s = 1; s < pasos; s++) {
        const x = Math.round(a.x + ((b.x - a.x) * s) / pasos) + (s % 2 ? -1 : 1);
        const y = Math.round(a.y + ((b.y - a.y) * s) / pasos);
        p.fillStyle = '#b9c6dc';
        p.fillRect(x, y, 1, 1);
      }
    }
  });

  return lienzo;
}

// ---------------------------------------------------------------------------
// Elementos animados.
// ---------------------------------------------------------------------------

const estrellas = (() => {
  const rnd = aleatorio(7);
  return Array.from({ length: 38 }, () => ({
    x: Math.floor(rnd() * ANCHO),
    y: Math.floor(rnd() * (HORIZONTE - 12)),
    fase: rnd() * Math.PI * 2,
    vel: 1 + rnd() * 2.5,
  }));
})();

export function dibujarEstrellas(p, t) {
  estrellas.forEach((e) => {
    if (Math.hypot(e.x - 148, e.y - 18) < 12) return;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * e.vel * 0.5 + e.fase));
    p.fillStyle = `rgba(255,255,240,${a.toFixed(2)})`;
    p.fillRect(e.x, e.y, 1, 1);
  });
}

const COLORES_LUCES = ['#ff5a5a', '#ffd23f', '#4fd17a', '#5ab0ff'];

export function dibujarCasa(p, c, t) {
  const { x, y, w, h } = c;
  const cx = x + Math.floor(w / 2);
  const alero = 4;
  const base = w + alero * 2;
  const alto = altoTecho(c);
  const chimX = x + w - 13;
  const chimArriba = y - alto + 3;

  // Sombra proyectada sobre la nieve.
  p.fillStyle = 'rgba(70,90,140,0.28)';
  p.fillRect(x + 3, y + h, w, 3);

  // Chimenea, detrás del techo.
  p.fillStyle = '#7d4e3c';
  p.fillRect(chimX, chimArriba, 6, alto - 3);
  p.fillStyle = NIEVE_CLARA;
  p.fillRect(chimX - 1, chimArriba - 1, 8, 2);

  // Pared con tablones y costado en sombra.
  p.fillStyle = c.pared;
  p.fillRect(x, y, w, h);
  p.fillStyle = c.paredSombra;
  for (let yy = y + 5; yy < y + h; yy += 5) p.fillRect(x, yy, w, 1);
  p.fillRect(x + w - 2, y, 2, h);

  // Techo escalonado con tejas y nieve en la parte alta.
  const corte = Math.round(alto * 0.58);
  for (let i = 0; i < alto; i++) {
    const ancho = Math.max(2, Math.round(base * (1 - i / alto)));
    const fx = Math.round(cx - ancho / 2);
    const fy = y - 1 - i;
    if (i >= corte) p.fillStyle = NIEVE_CLARA;
    else if (i === 0 || i % 3 === 0) p.fillStyle = c.techoSombra;
    else p.fillStyle = c.techo;
    p.fillRect(fx, fy, ancho, 1);
    if (i === corte - 1) {
      // Borde irregular de la nieve que cae sobre las tejas.
      p.fillStyle = NIEVE_CLARA;
      for (let px = 0; px < ancho; px++) {
        if ((px * 7 + i) % 5 < 2) p.fillRect(fx + px, fy, 1, 1);
      }
    }
  }

  // Ventanas iluminadas.
  const parpadeo = 0.85 + 0.15 * Math.sin(t * 3 + x);
  [x + 6, x + w - 15].forEach((vx) => {
    const vy = y + 9;
    p.fillStyle = '#5b3a2a';
    p.fillRect(vx - 1, vy - 1, 10, 10);
    p.fillStyle = '#ffd36e';
    p.fillRect(vx, vy, 8, 8);
    p.fillStyle = '#f2b04a';
    p.fillRect(vx, vy + 5, 8, 3);
    p.fillStyle = '#5b3a2a';
    p.fillRect(vx + 4, vy, 1, 8);
    p.fillRect(vx, vy + 4, 8, 1);
    p.fillStyle = NIEVE_CLARA;
    p.fillRect(vx - 1, vy + 9, 10, 1);
    brillo(p, vx + 4, vy + 4, 13, '255,190,90', 0.22 * parpadeo);
  });

  // Puerta con corona navideña. Su tamaño acompaña al de la protagonista
  // (18 px de alto) para que la escala de la casa resulte creíble.
  const dw = 10;
  const dh = 17;
  const dx = cx - 5;
  const dy = y + h - dh;
  p.fillStyle = '#3d2418';
  p.fillRect(dx - 1, dy - 1, dw + 2, dh + 1);
  p.fillStyle = c.puerta;
  p.fillRect(dx, dy, dw, dh);
  p.fillStyle = 'rgba(0,0,0,0.18)';
  p.fillRect(dx + 2, dy + 2, dw - 4, 5);
  p.fillRect(dx + 2, dy + 9, dw - 4, 6);
  p.fillStyle = '#ffd23f';
  p.fillRect(dx + dw - 2, dy + 9, 1, 1);
  circulo(p, cx, dy + 5, 3, '#2e8b4a');
  p.fillStyle = c.puerta;
  p.fillRect(cx - 1, dy + 4, 2, 2);
  p.fillStyle = '#e03a3a';
  p.fillRect(cx - 1, dy + 8, 3, 2);
  p.fillStyle = '#9aa9c2';
  p.fillRect(dx - 2, y + h, dw + 4, 2);

  dibujarLucesTecho(p, c, t, false);

  // Humo de la chimenea, calculado a partir del tiempo para no guardar estado.
  for (let i = 0; i < 5; i++) {
    const f = (t * 0.35 + i / 5 + x * 0.01) % 1;
    const sx = Math.round(chimX + 3 + Math.sin(f * 6 + i) * 3 * f);
    const sy = Math.round(chimArriba - 2 - f * 20);
    const tam = f < 0.5 ? 2 : 3;
    p.fillStyle = `rgba(220,228,242,${(0.55 * (1 - f)).toFixed(2)})`;
    p.fillRect(sx, sy, tam, tam);
  }
}

// Guirnalda de luces bajo el alero. Con `soloEncendidas` se omiten las
// bombillas apagadas: así se puede repintar sobre el velo oscuro de la
// celebración sin que las apagadas resalten más que el resto del pueblo.
export function dibujarLucesTecho(p, c, t, soloEncendidas) {
  const { x, y, w } = c;
  const alero = 4;
  const fase = Math.floor(t * 2.2);
  let n = 0;
  for (let lx = x - alero + 2; lx < x + w + alero - 1; lx += 4, n++) {
    const encendida = (n + fase) % 2 === 0;
    if (!encendida && soloEncendidas) continue;
    p.fillStyle = encendida ? COLORES_LUCES[n % 4] : '#4a4a5a';
    p.fillRect(lx, y + 1, 1, 2);
    if (encendida && n % 2 === 0) {
      brillo(p, lx, y + 2, 4, '255,230,170', 0.25);
    }
  }
}

export function dibujarPino(p, x, y) {
  p.fillStyle = 'rgba(70,90,140,0.25)';
  p.fillRect(x - 6, y, 12, 2);
  p.fillStyle = '#5c3b26';
  p.fillRect(x - 1, y - 3, 2, 3);
  const pisos = [
    { base: y - 3, ancho: 14, alto: 9 },
    { base: y - 9, ancho: 10, alto: 8 },
  ];
  pisos.forEach((piso) => {
    for (let i = 0; i < piso.alto; i++) {
      const ancho = Math.max(1, Math.round(piso.ancho * (1 - i / piso.alto)));
      p.fillStyle = i >= piso.alto - 2 ? NIEVE_CLARA : i % 3 === 0 ? '#1f4f38' : '#2c6b4a';
      p.fillRect(Math.round(x - ancho / 2), piso.base - i, ancho, 1);
    }
    p.fillStyle = NIEVE_CLARA;
    p.fillRect(x - (piso.ancho >> 1), piso.base, 2, 1);
    p.fillRect(x + (piso.ancho >> 1) - 2, piso.base, 2, 1);
  });
}

export function dibujarFarol(p, x, y, t) {
  p.fillStyle = 'rgba(70,90,140,0.25)';
  p.fillRect(x - 2, y, 5, 1);
  p.fillStyle = '#343a52';
  p.fillRect(x - 1, y - 1, 3, 1);
  p.fillRect(x, y - 16, 1, 16);
  p.fillRect(x - 2, y - 20, 5, 1);
  p.fillStyle = '#ffe29a';
  p.fillRect(x - 1, y - 19, 3, 3);
  p.fillStyle = NIEVE_CLARA;
  p.fillRect(x - 2, y - 21, 5, 1);
  brillo(p, x, y - 18, 14, '255,215,140', 0.3 + 0.04 * Math.sin(t * 5 + x));
}

// Luces del árbol generadas con semilla para que siempre ocupen el mismo lugar.
const PISOS_ARBOL = [
  { desde: 8, ancho: 46, alto: 16 },
  { desde: 20, ancho: 36, alto: 14 },
  { desde: 31, ancho: 26, alto: 13 },
];

const lucesArbol = (() => {
  const rnd = aleatorio(12);
  const luces = [];
  PISOS_ARBOL.forEach((piso) => {
    for (let k = 0; k < 7; k++) {
      const i = 1 + Math.floor(rnd() * (piso.alto - 3));
      const mitad = Math.round((piso.ancho * (1 - i / piso.alto)) / 2) - 2;
      if (mitad < 1) continue;
      luces.push({
        dx: Math.round((rnd() * 2 - 1) * mitad),
        dy: piso.desde + i,
        color: k % 4,
      });
    }
  });
  return luces;
})();

export function dibujarArbol(p, cx, base, t) {
  p.fillStyle = 'rgba(70,90,140,0.3)';
  p.fillRect(cx - 24, base, 48, 3);
  p.fillStyle = '#6b4228';
  p.fillRect(cx - 3, base - 8, 6, 8);

  PISOS_ARBOL.forEach((piso) => {
    for (let i = 0; i < piso.alto; i++) {
      const ancho = Math.max(1, Math.round(piso.ancho * (1 - i / piso.alto)));
      p.fillStyle = i === 0 ? '#174a2d' : i % 4 === 1 ? '#2f8a4f' : '#26744a';
      p.fillRect(Math.round(cx - ancho / 2), base - piso.desde - i, ancho, 1);
    }
    p.fillStyle = NIEVE_CLARA;
    p.fillRect(cx - (piso.ancho >> 1), base - piso.desde, 3, 1);
    p.fillRect(cx + (piso.ancho >> 1) - 3, base - piso.desde, 3, 1);
  });

  dibujarLucesArbol(p, cx, base, t, false);

  // Regalos al pie del árbol.
  const regalos = [
    { x: cx - 20, w: 9, h: 7, caja: '#d6283a', cinta: '#ffd23f' },
    { x: cx + 10, w: 9, h: 8, caja: '#3a78d6', cinta: '#f4f1e6' },
    { x: cx - 9, w: 6, h: 5, caja: '#f2c13f', cinta: '#2e8b4a' },
    { x: cx + 3, w: 6, h: 6, caja: '#2e8b4a', cinta: '#d6283a' },
  ];
  regalos.forEach((r) => {
    const ry = base - r.h + 2;
    p.fillStyle = r.caja;
    p.fillRect(r.x, ry, r.w, r.h);
    p.fillStyle = r.cinta;
    p.fillRect(r.x + (r.w >> 1), ry, 1, r.h);
    p.fillRect(r.x, ry + (r.h >> 1), r.w, 1);
    p.fillRect(r.x + (r.w >> 1) - 1, ry - 1, 3, 1);
  });
}

// Luces y estrella del árbol de la plaza; `soloEncendidas` cumple la misma
// función que en dibujarLucesTecho.
export function dibujarLucesArbol(p, cx, base, t, soloEncendidas) {
  const fase = Math.floor(t * 2);
  lucesArbol.forEach((l, i) => {
    const encendida = (i + fase) % 3 !== 0;
    if (!encendida && soloEncendidas) return;
    p.fillStyle = encendida ? COLORES_LUCES[l.color] : '#2b3b30';
    p.fillRect(cx + l.dx, base - l.dy, 1, 1);
    if (encendida && i % 3 === 0) brillo(p, cx + l.dx, base - l.dy, 4, '255,230,170', 0.3);
  });

  // Estrella en la punta.
  const sy = base - 46;
  p.fillStyle = '#ffe066';
  p.fillRect(cx - 1, sy - 2, 3, 5);
  p.fillRect(cx - 3, sy, 7, 1);
  p.fillStyle = '#fff6c2';
  p.fillRect(cx, sy, 1, 1);
  brillo(p, cx, sy, 16, '255,220,120', 0.35 + 0.12 * Math.sin(t * 2.5));
}

// ---------------------------------------------------------------------------
// Guirnalda a lo largo de un camino ya desbloqueado. Las bombillas aparecen
// en orden desde la plaza hacia la casa a partir del instante `desde`, de
// modo que al resolver el rompecabezas el camino se "enciende" en cadena.
// ---------------------------------------------------------------------------

const SEPARACION_BOMBILLAS = 7;
const RETRASO_POR_BOMBILLA = 0.05;

function puntosGuirnalda(camino) {
  const puntos = [];
  for (let i = 0; i < camino.length - 1; i++) {
    const a = camino[i];
    const b = camino[i + 1];
    const largo = Math.hypot(b.x - a.x, b.y - a.y);
    const nx = -(b.y - a.y) / largo;
    const ny = (b.x - a.x) / largo;
    for (let d = i === 0 ? 10 : 0; d < largo; d += SEPARACION_BOMBILLAS) {
      const x = a.x + ((b.x - a.x) * d) / largo;
      const y = a.y + ((b.y - a.y) * d) / largo;
      puntos.push({ x: Math.round(x + nx * 6), y: Math.round(y + ny * 6) });
      puntos.push({ x: Math.round(x - nx * 6), y: Math.round(y - ny * 6) });
    }
  }
  return puntos;
}

const cacheGuirnaldas = new Map();

export function dibujarLucesCamino(p, casa, t, desde, soloEncendidas = false) {
  if (!cacheGuirnaldas.has(casa.id)) cacheGuirnaldas.set(casa.id, puntosGuirnalda(casa.camino));
  const puntos = cacheGuirnaldas.get(casa.id);
  const transcurrido = t - desde;
  const fase = Math.floor(t * 2);

  puntos.forEach((pt, i) => {
    const orden = i >> 1;
    if (transcurrido < orden * RETRASO_POR_BOMBILLA) return;
    const encendida = (orden + fase) % 3 !== 0;
    if (soloEncendidas && !encendida) return;
    if (!soloEncendidas) {
      p.fillStyle = '#2d6b45';
      p.fillRect(pt.x, pt.y + 2, 1, 1);
    }
    p.fillStyle = encendida ? COLORES_LUCES[orden % 4] : '#5a6078';
    p.fillRect(pt.x, pt.y, 1, 2);
    if (encendida && orden % 2 === 0) brillo(p, pt.x, pt.y + 1, 5, '255,225,160', 0.28);
  });
}

// ---------------------------------------------------------------------------
// Nevada en primer plano.
// ---------------------------------------------------------------------------

export function crearNevada(cantidad) {
  const copos = Array.from({ length: cantidad }, () => ({
    x: Math.random() * ANCHO,
    y: Math.random() * ALTO,
    vel: 8 + Math.random() * 14,
    vaiven: Math.random() * Math.PI * 2,
    tam: Math.random() < 0.25 ? 2 : 1,
  }));

  return {
    actualizar(dt) {
      copos.forEach((c) => {
        c.y += c.vel * dt;
        c.vaiven += dt;
        c.x += Math.sin(c.vaiven) * 6 * dt;
        if (c.y > ALTO) {
          c.y = -2;
          c.x = Math.random() * ANCHO;
        }
        if (c.x < -2) c.x = ANCHO;
        if (c.x > ANCHO + 2) c.x = 0;
      });
    },
    dibujar(p) {
      p.fillStyle = 'rgba(255,255,255,0.85)';
      copos.forEach((c) => p.fillRect(Math.round(c.x), Math.round(c.y), c.tam, c.tam));
    },
  };
}

export { PINOS, FAROLES };
