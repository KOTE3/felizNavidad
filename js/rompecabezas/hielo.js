// Rompecabezas "Camino de hielo": un lago congelado sobre el que la
// protagonista se desliza en línea recta hasta chocar con un obstáculo o con
// la orilla. Hay que encontrar la secuencia de deslizamientos que la deja
// en la puerta de la casa (borde superior del tablero).
//
// Los niveles se generan al azar y se validan con una búsqueda en anchura
// sobre los estados alcanzables, de modo que siempre tienen solución y
// exigen un mínimo de movimientos.

import { ANCHO, ALTO } from '../datos.js';

const DIRECCIONES = {
  arriba: { df: -1, dc: 0 },
  abajo: { df: 1, dc: 0 },
  izquierda: { df: 0, dc: -1 },
  derecha: { df: 0, dc: 1 },
};

const VELOCIDAD_DESLIZ = 9; // celdas por segundo
const PAUSA_VICTORIA = 1.6;

function azar(n) {
  return Math.floor(Math.random() * n);
}

// Calcula dónde se detiene un deslizamiento: avanza mientras la siguiente
// celda sea hielo libre y se frena al pisar la meta.
function destinoDeslizamiento(nivel, f, c, dir) {
  const { df, dc } = DIRECCIONES[dir];
  let nf = f;
  let nc = c;
  for (;;) {
    const tf = nf + df;
    const tc = nc + dc;
    if (tf < 0 || tc < 0 || tf >= nivel.filas || tc >= nivel.cols) break;
    if (nivel.obstaculos[tf][tc]) break;
    nf = tf;
    nc = tc;
    if (nf === nivel.meta.f && nc === nivel.meta.c) break;
  }
  return { f: nf, c: nc };
}

// Búsqueda en anchura desde (f, c). Devuelve la cantidad de movimientos hasta
// la meta y el primer movimiento de una solución óptima, o null si la meta
// no es alcanzable desde esa posición.
function resolver(nivel, f, c) {
  const clave = (a, b) => a * nivel.cols + b;
  const visitado = new Map([[clave(f, c), { dist: 0, primero: null }]]);
  const cola = [{ f, c }];
  while (cola.length) {
    const actual = cola.shift();
    const info = visitado.get(clave(actual.f, actual.c));
    if (actual.f === nivel.meta.f && actual.c === nivel.meta.c) return info;
    for (const dir of Object.keys(DIRECCIONES)) {
      const d = destinoDeslizamiento(nivel, actual.f, actual.c, dir);
      const k = clave(d.f, d.c);
      if (visitado.has(k)) continue;
      visitado.set(k, { dist: info.dist + 1, primero: info.primero ?? dir });
      cola.push(d);
    }
  }
  return null;
}

function generarNivel({ cols, filas, obstaculos, minimo }) {
  for (let intento = 0; intento < 800; intento++) {
    const nivel = {
      cols,
      filas,
      obstaculos: Array.from({ length: filas }, () => Array(cols).fill(null)),
      inicio: { f: filas - 1, c: azar(cols) },
      meta: { f: 0, c: azar(cols) },
    };
    let colocados = 0;
    while (colocados < obstaculos) {
      const f = azar(filas);
      const c = azar(cols);
      if (nivel.obstaculos[f][c]) continue;
      if (f === nivel.inicio.f && c === nivel.inicio.c) continue;
      if (f === nivel.meta.f && c === nivel.meta.c) continue;
      // Variedad visual: la mayoría son rocas, algunos muñecos de nieve y pinos.
      const r = Math.random();
      nivel.obstaculos[f][c] = r < 0.6 ? 'roca' : r < 0.82 ? 'muneco' : 'pino';
      colocados++;
    }
    // Se relaja la exigencia en los últimos intentos para no fallar nunca.
    const exigido = intento < 600 ? minimo : Math.max(2, minimo - 2);
    const solucion = resolver(nivel, nivel.inicio.f, nivel.inicio.c);
    if (solucion && solucion.dist >= exigido && solucion.dist <= exigido + 4) return nivel;
  }
  // Respaldo improbable: lago sin obstáculos.
  return {
    cols,
    filas,
    obstaculos: Array.from({ length: filas }, () => Array(cols).fill(null)),
    inicio: { f: filas - 1, c: 0 },
    meta: { f: 0, c: cols - 1 },
  };
}

export function crearRompecabezasHielo({ niveles, colorTecho, sprites, alCambiarNivel, alResolver }) {
  let indice = 0;
  let nivel = null;
  let tiempo = 0;
  let ganado = false;
  let relojVictoria = 0;
  let sugerencia = null; // { dir, hasta }
  const estelas = [];

  // Estado de la protagonista sobre el tablero.
  const pj = { f: 0, c: 0, x: 0, y: 0, dir: 'arriba', mov: null };
  const geo = { celda: 0, x: 0, y: 0 };

  function centroCelda(f, c) {
    return {
      x: geo.x + c * geo.celda + Math.floor(geo.celda / 2),
      y: geo.y + f * geo.celda + geo.celda - 3,
    };
  }

  function colocarEnInicio() {
    pj.f = nivel.inicio.f;
    pj.c = nivel.inicio.c;
    const pos = centroCelda(pj.f, pj.c);
    pj.x = pos.x;
    pj.y = pos.y;
    pj.dir = 'arriba';
    pj.mov = null;
    ganado = false;
    sugerencia = null;
  }

  function prepararNivel() {
    const conf = niveles[indice];
    nivel = generarNivel(conf);
    geo.celda = Math.min(Math.floor(150 / nivel.cols), Math.floor(176 / nivel.filas));
    geo.x = Math.floor((ANCHO - geo.celda * nivel.cols) / 2);
    geo.y = 104;
    colocarEnInicio();
    alCambiarNivel?.(indice + 1, niveles.length);
  }

  function mover(dir) {
    if (ganado || pj.mov) return;
    pj.dir = dir;
    const destino = destinoDeslizamiento(nivel, pj.f, pj.c, dir);
    if (destino.f === pj.f && destino.c === pj.c) return;
    const hasta = centroCelda(destino.f, destino.c);
    const celdas = Math.abs(destino.f - pj.f) + Math.abs(destino.c - pj.c);
    pj.mov = {
      desde: { x: pj.x, y: pj.y },
      hasta,
      duracion: celdas / VELOCIDAD_DESLIZ,
      progreso: 0,
      destino,
    };
    sugerencia = null;
    try {
      navigator.vibrate?.(6);
    } catch {
      /* vibración no disponible */
    }
  }

  function terminarMovimiento() {
    const { destino, hasta } = pj.mov;
    pj.f = destino.f;
    pj.c = destino.c;
    pj.x = hasta.x;
    pj.y = hasta.y;
    pj.mov = null;
    if (pj.f === nivel.meta.f && pj.c === nivel.meta.c) {
      ganado = true;
      relojVictoria = 0;
      pj.dir = 'arriba';
    }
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

  function dibujarLago(p) {
    const { cols, filas } = nivel;
    const w = geo.celda * cols;
    const h = geo.celda * filas;

    // Orilla nevada alrededor del lago.
    p.fillStyle = '#e8eff8';
    p.fillRect(geo.x - 5, geo.y - 5, w + 10, h + 10);
    p.fillStyle = '#c3d0e4';
    p.fillRect(geo.x - 5, geo.y + h + 3, w + 10, 2);

    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < cols; c++) {
        const x = geo.x + c * geo.celda;
        const y = geo.y + f * geo.celda;
        p.fillStyle = (f + c) % 2 ? '#a6d4ef' : '#b0daf2';
        p.fillRect(x, y, geo.celda, geo.celda);
        // Destellos diagonales fijos para dar sensación de hielo pulido.
        if ((f * 7 + c * 3) % 5 === 0) {
          p.fillStyle = '#d8f0fc';
          for (let k = 0; k < 4; k++) p.fillRect(x + 3 + k, y + 7 - k, 1, 1);
        }
      }
    }

    // Tapete de bienvenida en la meta y huellas en la salida.
    const meta = { x: geo.x + nivel.meta.c * geo.celda, y: geo.y };
    p.fillStyle = '#c23b3b';
    p.fillRect(meta.x + 2, meta.y + 3, geo.celda - 4, geo.celda - 6);
    p.fillStyle = '#e8c25a';
    p.fillRect(meta.x + 3, meta.y + 4, geo.celda - 6, 1);
    p.fillRect(meta.x + 3, meta.y + geo.celda - 5, geo.celda - 6, 1);

    const ini = { x: geo.x + nivel.inicio.c * geo.celda, y: geo.y + (filas - 1) * geo.celda };
    p.fillStyle = '#e8eff8';
    p.fillRect(ini.x, ini.y + geo.celda, geo.celda, 5);
    p.fillStyle = '#c3d0e4';
    p.fillRect(ini.x + 5, ini.y + geo.celda + 1, 2, 2);
    p.fillRect(ini.x + geo.celda - 7, ini.y + geo.celda + 2, 2, 2);
  }

  function dibujarObstaculo(p, tipo, f, c) {
    const x = geo.x + c * geo.celda;
    const y = geo.y + f * geo.celda;
    const m = Math.floor(geo.celda / 2);
    p.fillStyle = 'rgba(40,70,110,0.25)';
    p.fillRect(x + 2, y + geo.celda - 4, geo.celda - 4, 3);

    if (tipo === 'roca') {
      p.fillStyle = '#6f7a8e';
      p.fillRect(x + 2, y + 5, geo.celda - 4, geo.celda - 8);
      p.fillRect(x + 4, y + 3, geo.celda - 8, 2);
      p.fillStyle = '#929cb0';
      p.fillRect(x + 4, y + 5, geo.celda - 9, 3);
      p.fillStyle = '#f4f8fd';
      p.fillRect(x + 4, y + 2, geo.celda - 8, 2);
      p.fillRect(x + 3, y + 4, 3, 1);
    } else if (tipo === 'muneco') {
      p.fillStyle = '#f4f8fd';
      p.fillRect(x + m - 5, y + geo.celda - 11, 10, 8);
      p.fillRect(x + m - 3, y + 2, 7, 7);
      p.fillStyle = '#c8d4e6';
      p.fillRect(x + m + 3, y + geo.celda - 11, 2, 8);
      p.fillStyle = '#2a2f45';
      p.fillRect(x + m - 2, y + 4, 1, 1);
      p.fillRect(x + m + 1, y + 4, 1, 1);
      p.fillRect(x + m, y + geo.celda - 9, 1, 1);
      p.fillRect(x + m, y + geo.celda - 6, 1, 1);
      p.fillStyle = '#f08a2c';
      p.fillRect(x + m, y + 6, 3, 1);
      p.fillStyle = '#d6283a';
      p.fillRect(x + m - 4, y + 9, 9, 2);
    } else {
      p.fillStyle = '#5c3b26';
      p.fillRect(x + m - 1, y + geo.celda - 5, 2, 3);
      for (let i = 0; i < geo.celda - 6; i++) {
        const ancho = Math.max(1, Math.round((geo.celda - 4) * (1 - i / (geo.celda - 6))));
        p.fillStyle = i > geo.celda - 9 ? '#f4f8fd' : i % 3 === 0 ? '#1f4f38' : '#2c6b4a';
        p.fillRect(x + m - Math.floor(ancho / 2), y + geo.celda - 5 - i, ancho, 1);
      }
    }
  }

  function dibujarCasita(p) {
    const cx = geo.x + nivel.meta.c * geo.celda + Math.floor(geo.celda / 2);
    const base = geo.y - 5;
    p.fillStyle = '#c99a6b';
    p.fillRect(cx - 9, base - 13, 18, 13);
    for (let i = 0; i < 9; i++) {
      p.fillStyle = i >= 7 ? '#f4f8fd' : colorTecho;
      p.fillRect(cx - 11 + i, base - 14 - i, 22 - i * 2, 1);
    }
    p.fillStyle = '#ffd36e';
    p.fillRect(cx - 7, base - 10, 3, 3);
    p.fillRect(cx + 4, base - 10, 3, 3);
    // La puerta se abre al llegar.
    p.fillStyle = ganado ? '#ffe7a8' : '#5b3620';
    p.fillRect(cx - 2, base - 8, 5, 8);
  }

  function dibujarProtagonista(p) {
    const sprite = sprites[pj.dir][0];
    let alfa = 1;
    let subida = 0;
    if (ganado) {
      // Entra por la puerta: sube un poco y se desvanece.
      const k = Math.min(relojVictoria / 0.8, 1);
      subida = Math.round(k * 6);
      alfa = 1 - k;
    }
    const x = Math.round(pj.x);
    const y = Math.round(pj.y) - subida;
    p.save();
    p.globalAlpha = alfa;
    p.fillStyle = 'rgba(40,70,110,0.3)';
    p.fillRect(x - 4, y - 1, 8, 2);
    p.drawImage(sprite, x - (sprite.width >> 1), y - sprite.height);
    p.restore();
  }

  function dibujarSugerencia(p) {
    if (!sugerencia || pj.mov) return;
    const { df, dc } = DIRECCIONES[sugerencia.dir];
    const pulso = Math.round(2 + Math.sin(tiempo * 10) * 2);
    const cx = Math.round(pj.x) + dc * (12 + pulso);
    const cy = Math.round(pj.y) - 8 + df * (14 + pulso);
    p.fillStyle = '#ffd23f';
    // Punta triangular de 7 px más un cuerpo de 4 px, orientados según la
    // dirección sugerida.
    for (let i = 0; i < 4; i++) {
      const largo = 7 - i * 2;
      if (dc !== 0) p.fillRect(cx + dc * i, cy - Math.floor(largo / 2), 1, largo);
      else p.fillRect(cx - Math.floor(largo / 2), cy + df * i, largo, 1);
    }
    if (dc !== 0) p.fillRect(dc > 0 ? cx - 4 : cx + 1, cy - 1, 4, 3);
    else p.fillRect(cx - 1, df > 0 ? cy - 4 : cy + 1, 3, 4);
  }

  return {
    titulo: 'Camino de hielo',
    ayuda: 'Desliza el dedo (o toca hacia un lado) para patinar. Solo frenas al chocar con algo: llega al tapete de la puerta.',

    iniciar() {
      indice = 0;
      tiempo = 0;
      prepararNivel();
    },

    actualizar(dt) {
      tiempo += dt;
      if (pj.mov) {
        pj.mov.progreso += dt;
        const k = Math.min(pj.mov.progreso / pj.mov.duracion, 1);
        pj.x = pj.mov.desde.x + (pj.mov.hasta.x - pj.mov.desde.x) * k;
        pj.y = pj.mov.desde.y + (pj.mov.hasta.y - pj.mov.desde.y) * k;
        if (Math.random() < 0.7) estelas.push({ x: pj.x + azar(5) - 2, y: pj.y - 1, vida: 0.4 });
        if (k >= 1) terminarMovimiento();
      }
      for (let i = estelas.length - 1; i >= 0; i--) {
        estelas[i].vida -= dt;
        if (estelas[i].vida <= 0) estelas.splice(i, 1);
      }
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
      dibujarLago(p);
      dibujarCasita(p);

      estelas.forEach((e) => {
        p.fillStyle = `rgba(255,255,255,${(e.vida / 0.4).toFixed(2)})`;
        p.fillRect(Math.round(e.x), Math.round(e.y), 1, 1);
      });

      // Obstáculos y protagonista ordenados por fila para que se solapen bien.
      const filaPj = (pj.y - geo.y) / geo.celda;
      let pjDibujada = false;
      for (let f = 0; f < nivel.filas; f++) {
        if (!pjDibujada && filaPj < f + 0.5) {
          dibujarProtagonista(p);
          pjDibujada = true;
        }
        for (let c = 0; c < nivel.cols; c++) {
          const tipo = nivel.obstaculos[f][c];
          if (tipo) dibujarObstaculo(p, tipo, f, c);
        }
      }
      if (!pjDibujada) dibujarProtagonista(p);
      dibujarSugerencia(p);
    },

    deslizar(dir) {
      mover(dir);
    },

    // Un toque se interpreta como deslizamiento hacia el lado en que se tocó,
    // tomando a la protagonista como referencia.
    tocar(x, y) {
      const dx = x - pj.x;
      const dy = y - (pj.y - 8);
      if (Math.hypot(dx, dy) < 6) return;
      if (Math.abs(dx) > Math.abs(dy)) mover(dx > 0 ? 'derecha' : 'izquierda');
      else mover(dy > 0 ? 'abajo' : 'arriba');
    },

    // Indica el siguiente movimiento de una solución óptima. Si desde la
    // posición actual ya no hay salida, vuelve al punto de partida.
    pista() {
      if (ganado || pj.mov) return;
      const sol = resolver(nivel, pj.f, pj.c);
      if (!sol) {
        colocarEnInicio();
        return;
      }
      if (sol.primero) sugerencia = { dir: sol.primero, hasta: tiempo + 2 };
    },

    reiniciar() {
      if (ganado) return;
      colocarEnInicio();
    },
  };
}
