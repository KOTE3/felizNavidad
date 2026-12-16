// Rompecabezas "Enciende el camino": una cuadrícula de tramos de guirnalda
// que se giran al tocarlos hasta llevar la corriente desde el enchufe
// (abajo a la izquierda) hasta la casa (arriba a la derecha).
//
// Cada pieza se representa con una máscara de 4 bits que indica hacia qué
// lados sale el cable: N=1, E=2, S=4, O=8. Girar 90° en sentido horario
// equivale a rotar la máscara un bit a la izquierda dentro de esos 4 bits.

import { ANCHO, ALTO } from '../datos.js';

const N = 1;
const E = 2;
const S = 4;
const O = 8;
const DIRECCIONES = [
  { bit: N, df: -1, dc: 0, opuesto: S },
  { bit: E, df: 0, dc: 1, opuesto: O },
  { bit: S, df: 1, dc: 0, opuesto: N },
  { bit: O, df: 0, dc: -1, opuesto: E },
];

const COLORES = ['#ff5a5a', '#ffd23f', '#4fd17a', '#5ab0ff', '#ff8fd0'];
const DURACION_GIRO = 0.12;
const PAUSA_VICTORIA = 1.6;

export function girar(mascara) {
  return ((mascara << 1) | (mascara >> 3)) & 15;
}

function barajar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

// Busca un recorrido aleatorio sin cruces entre la celda inicial y la final
// mediante búsqueda en profundidad con vecinos barajados. Se acota la
// longitud para que el nivel no resulte ni trivial ni tedioso.
function buscarRecorrido(tam) {
  const inicio = { f: tam - 1, c: 0 };
  const fin = { f: 0, c: tam - 1 };
  const minimo = 2 * tam + 1;
  const maximo = Math.floor(tam * tam * 0.68);

  for (let intento = 0; intento < 300; intento++) {
    const visitado = new Set();
    const recorrido = [];
    const clave = (f, c) => f * tam + c;

    const avanzar = (f, c) => {
      visitado.add(clave(f, c));
      recorrido.push({ f, c });
      if (f === fin.f && c === fin.c) return true;
      if (recorrido.length >= maximo) {
        recorrido.pop();
        visitado.delete(clave(f, c));
        return false;
      }
      for (const d of barajar([...DIRECCIONES])) {
        const nf = f + d.df;
        const nc = c + d.dc;
        if (nf < 0 || nc < 0 || nf >= tam || nc >= tam) continue;
        if (visitado.has(clave(nf, nc))) continue;
        if (avanzar(nf, nc)) return true;
      }
      recorrido.pop();
      visitado.delete(clave(f, c));
      return false;
    };

    if (avanzar(inicio.f, inicio.c) && recorrido.length >= minimo) return recorrido;
  }
  // Respaldo: recorrido en L, siempre válido.
  const respaldo = [];
  for (let c = 0; c < tam; c++) respaldo.push({ f: tam - 1, c });
  for (let f = tam - 2; f >= 0; f--) respaldo.push({ f, c: tam - 1 });
  return respaldo;
}

function bitHacia(a, b) {
  return DIRECCIONES.find((d) => a.f + d.df === b.f && a.c + d.dc === b.c).bit;
}

function crearNivel(tam) {
  const recorrido = buscarRecorrido(tam);
  const solucion = Array.from({ length: tam }, () => Array(tam).fill(0));
  const enRecorrido = new Set(recorrido.map((r) => r.f * tam + r.c));

  recorrido.forEach((celda, i) => {
    const entrada = i === 0 ? S : bitHacia(celda, recorrido[i - 1]);
    const salida = i === recorrido.length - 1 ? N : bitHacia(celda, recorrido[i + 1]);
    solucion[celda.f][celda.c] = entrada | salida;
  });

  // Las celdas fuera del recorrido reciben piezas de relleno para que la
  // solución no sea evidente a simple vista.
  const relleno = [N | S, N | E, N | E, N | E | S];
  for (let f = 0; f < tam; f++) {
    for (let c = 0; c < tam; c++) {
      if (enRecorrido.has(f * tam + c)) continue;
      let m = relleno[Math.floor(Math.random() * relleno.length)];
      for (let k = Math.floor(Math.random() * 4); k > 0; k--) m = girar(m);
      solucion[f][c] = m;
    }
  }

  const piezas = solucion.map((fila, f) => fila.map((mascara, c) => {
    let actual = mascara;
    for (let k = Math.floor(Math.random() * 4); k > 0; k--) actual = girar(actual);
    return { mascara: actual, solucion: mascara, giro: 0, color: (f * 3 + c * 7) % COLORES.length };
  }));

  return { tam, piezas, recorrido };
}

// Devuelve el conjunto de celdas que reciben corriente partiendo del enchufe.
function trazarCorriente(nivel) {
  const { tam, piezas } = nivel;
  const encendidas = new Set();
  const inicio = piezas[tam - 1][0];
  if (!(inicio.mascara & S)) return encendidas;

  const pendientes = [{ f: tam - 1, c: 0 }];
  encendidas.add((tam - 1) * tam);
  while (pendientes.length) {
    const { f, c } = pendientes.pop();
    const pieza = piezas[f][c];
    DIRECCIONES.forEach((d) => {
      if (!(pieza.mascara & d.bit)) return;
      const nf = f + d.df;
      const nc = c + d.dc;
      if (nf < 0 || nc < 0 || nf >= tam || nc >= tam) return;
      const clave = nf * tam + nc;
      if (encendidas.has(clave)) return;
      if (!(piezas[nf][nc].mascara & d.opuesto)) return;
      encendidas.add(clave);
      pendientes.push({ f: nf, c: nc });
    });
  }
  return encendidas;
}

function resuelto(nivel, encendidas) {
  const { tam, piezas } = nivel;
  return encendidas.has(tam - 1) && (piezas[0][tam - 1].mascara & N) !== 0;
}

export function crearRompecabezasLuces({ niveles, colorTecho, alCambiarNivel, alResolver }) {
  let indice = 0;
  let nivel = null;
  let encendidas = new Set();
  let ganado = false;
  let relojVictoria = 0;
  let resaltada = null; // { f, c, hasta }
  let tiempo = 0;

  // Geometría del tablero en coordenadas lógicas.
  const geo = { celda: 0, x: 0, y: 0 };

  function prepararNivel() {
    nivel = crearNivel(niveles[indice].tam);
    // Se evita que el nivel aparezca resuelto por azar al barajar.
    while (resuelto(nivel, trazarCorriente(nivel))) {
      const { f, c } = nivel.recorrido[0];
      nivel.piezas[f][c].mascara = girar(nivel.piezas[f][c].mascara);
    }
    geo.celda = Math.floor(148 / nivel.tam);
    geo.x = Math.floor((ANCHO - geo.celda * nivel.tam) / 2);
    geo.y = 104;
    encendidas = trazarCorriente(nivel);
    ganado = false;
    resaltada = null;
    alCambiarNivel?.(indice + 1, niveles.length);
  }

  function evaluar() {
    encendidas = trazarCorriente(nivel);
    if (resuelto(nivel, encendidas)) {
      ganado = true;
      relojVictoria = 0;
    }
  }

  function girarPieza(f, c) {
    const pieza = nivel.piezas[f][c];
    pieza.mascara = girar(pieza.mascara);
    pieza.giro = -Math.PI / 2;
    try {
      navigator.vibrate?.(8);
    } catch {
      /* vibración no disponible */
    }
    evaluar();
  }

  // --- Dibujo ---------------------------------------------------------------

  function dibujarFondo(p) {
    p.fillStyle = '#0f1838';
    p.fillRect(0, 0, ANCHO, ALTO);
    p.fillStyle = '#131f43';
    for (let y = 0; y < ALTO; y += 8) p.fillRect(0, y, ANCHO, 4);
    const t = tiempo;
    for (let i = 0; i < 40; i++) {
      const x = (i * 53 + Math.floor(t * (6 + (i % 5)))) % ANCHO;
      const y = (i * 97 + Math.floor(t * (10 + (i % 7)) * 1.3)) % ALTO;
      p.fillStyle = 'rgba(255,255,255,0.5)';
      p.fillRect(x, y, 1, 1);
    }
  }

  function dibujarPieza(p, pieza, cx, cy, encendida, f, c) {
    const mitad = geo.celda / 2;
    const cable = encendida ? '#5fd38a' : '#3f8f5c';
    const apagado = '#7a819c';

    p.save();
    p.translate(cx, cy);
    if (pieza.giro) p.rotate(pieza.giro);

    DIRECCIONES.forEach((d, i) => {
      if (!(pieza.mascara & d.bit)) return;
      const ang = (i * Math.PI) / 2;
      p.save();
      p.rotate(ang);
      // Brazo hacia el norte en el sistema rotado.
      p.fillStyle = cable;
      p.fillRect(-2, -mitad, 4, mitad + 2);
      const by = -Math.round(mitad * 0.55);
      const color = COLORES[(pieza.color + i) % COLORES.length];
      const parpadeo = ganado ? Math.floor(tiempo * 8 + i) % 2 === 0 : true;
      p.fillStyle = encendida && parpadeo ? color : apagado;
      p.fillRect(2, by - 3, 4, 5);
      p.fillStyle = encendida ? '#ffffff' : '#9aa1bb';
      p.fillRect(3, by - 2, 1, 1);
      p.fillStyle = '#2a2f45';
      p.fillRect(2, by - 4, 4, 1);
      p.restore();
    });

    p.fillStyle = cable;
    p.fillRect(-3, -3, 6, 6);
    p.restore();

    if (encendida && !pieza.giro) {
      DIRECCIONES.forEach((d, i) => {
        if (!(pieza.mascara & d.bit)) return;
        const r = Math.round(mitad * 0.55);
        const gx = cx + [1, r, -1, -r][i] * 1;
        const gy = cy + [-r, 1, r, -1][i] * 1;
        const grad = p.createRadialGradient(gx, gy, 0, gx, gy, 7);
        grad.addColorStop(0, 'rgba(255,230,160,0.35)');
        grad.addColorStop(1, 'rgba(255,230,160,0)');
        p.save();
        p.globalCompositeOperation = 'lighter';
        p.fillStyle = grad;
        p.fillRect(gx - 7, gy - 7, 14, 14);
        p.restore();
      });
    }

    if (resaltada && resaltada.f === f && resaltada.c === c) {
      const a = 0.5 + 0.5 * Math.sin(tiempo * 10);
      p.strokeStyle = `rgba(255,210,63,${a.toFixed(2)})`;
      p.lineWidth = 2;
      p.strokeRect(cx - mitad + 2, cy - mitad + 2, geo.celda - 4, geo.celda - 4);
    }
  }

  function dibujarEnchufe(p) {
    const x = geo.x + Math.floor(geo.celda / 2);
    const y = geo.y + geo.celda * nivel.tam;
    const activo = encendidas.size > 0;
    p.fillStyle = activo ? '#5fd38a' : '#3f8f5c';
    p.fillRect(x - 2, y, 4, 8);
    p.fillStyle = '#8a93b0';
    p.fillRect(x - 6, y + 8, 12, 10);
    p.fillStyle = '#5c6480';
    p.fillRect(x - 6, y + 16, 12, 2);
    p.fillStyle = '#2a2f45';
    p.fillRect(x - 3, y + 11, 2, 3);
    p.fillRect(x + 1, y + 11, 2, 3);
    p.fillStyle = activo ? '#ffd23f' : '#6b7290';
    p.fillRect(x - 1, y + 4, 2, 2);
  }

  function dibujarCasita(p) {
    const cx = geo.x + geo.celda * (nivel.tam - 1) + Math.floor(geo.celda / 2);
    const base = geo.y - 6;
    const encendida = ganado;
    p.fillStyle = encendida ? '#5fd38a' : '#3f8f5c';
    p.fillRect(cx - 2, base, 4, 6);
    p.fillStyle = '#f1d3c2';
    p.fillRect(cx - 8, base - 12, 16, 12);
    for (let i = 0; i < 8; i++) {
      p.fillStyle = i >= 6 ? '#f4f8fd' : colorTecho;
      p.fillRect(cx - 10 + i, base - 13 - i, 20 - i * 2, 1);
    }
    p.fillStyle = encendida ? '#ffd36e' : '#3a3f55';
    p.fillRect(cx - 6, base - 9, 4, 4);
    p.fillRect(cx + 2, base - 9, 4, 4);
    p.fillStyle = '#7a4a2a';
    p.fillRect(cx - 2, base - 6, 4, 6);
    if (encendida) {
      const grad = p.createRadialGradient(cx, base - 7, 0, cx, base - 7, 22);
      grad.addColorStop(0, 'rgba(255,200,110,0.45)');
      grad.addColorStop(1, 'rgba(255,200,110,0)');
      p.save();
      p.globalCompositeOperation = 'lighter';
      p.fillStyle = grad;
      p.fillRect(cx - 22, base - 29, 44, 44);
      p.restore();
    }
  }

  return {
    titulo: 'Enciende el camino',
    ayuda: 'Toca los cables para girarlos y lleva la luz del enchufe hasta la casa.',

    actualizar(dt) {
      tiempo += dt;
      nivel.piezas.forEach((fila) => fila.forEach((pieza) => {
        if (!pieza.giro) return;
        pieza.giro += (Math.PI / 2) * (dt / DURACION_GIRO);
        if (pieza.giro >= 0) pieza.giro = 0;
      }));
      if (resaltada && tiempo > resaltada.hasta) resaltada = null;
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
      const { tam, piezas } = nivel;
      const tamTablero = geo.celda * tam;
      p.fillStyle = '#0a1028';
      p.fillRect(geo.x - 3, geo.y - 3, tamTablero + 6, tamTablero + 6);

      for (let f = 0; f < tam; f++) {
        for (let c = 0; c < tam; c++) {
          const x = geo.x + c * geo.celda;
          const y = geo.y + f * geo.celda;
          const encendida = encendidas.has(f * tam + c);
          p.fillStyle = encendida ? '#2a3868' : '#1c2850';
          p.fillRect(x + 1, y + 1, geo.celda - 2, geo.celda - 2);
          p.fillStyle = encendida ? '#34437a' : '#243263';
          p.fillRect(x + 1, y + 1, geo.celda - 2, 1);
          // Centro entero para que los giros de 90° caigan en píxeles exactos.
          const cx = x + Math.floor(geo.celda / 2);
          const cy = y + Math.floor(geo.celda / 2);
          dibujarPieza(p, piezas[f][c], cx, cy, encendida, f, c);
        }
      }
      dibujarEnchufe(p);
      dibujarCasita(p);
    },

    tocar(x, y) {
      if (ganado) return;
      const c = Math.floor((x - geo.x) / geo.celda);
      const f = Math.floor((y - geo.y) / geo.celda);
      if (f < 0 || c < 0 || f >= nivel.tam || c >= nivel.tam) return;
      girarPieza(f, c);
    },

    // Corrige una pieza del recorrido de la solución que esté mal orientada.
    pista() {
      if (ganado) return;
      const pendiente = nivel.recorrido.find(({ f, c }) => {
        const pieza = nivel.piezas[f][c];
        return pieza.mascara !== pieza.solucion;
      });
      if (!pendiente) return;
      const { f, c } = pendiente;
      const pieza = nivel.piezas[f][c];
      while (pieza.mascara !== pieza.solucion) pieza.mascara = girar(pieza.mascara);
      pieza.giro = -Math.PI / 2;
      resaltada = { f, c, hasta: tiempo + 1.2 };
      evaluar();
    },

    get ganado() {
      return ganado;
    },

    iniciar() {
      indice = 0;
      tiempo = 0;
      prepararNivel();
    },
  };
}
