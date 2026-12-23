// Escena del interior de una casa: dibuja el cuarto, ubica a los familiares
// y resuelve qué persona se tocó. Los mensajes y la interfaz HTML los
// gestiona main.js.

import { ANCHO, ALTO } from './datos.js';
import { ANCHO_INT, ALTO_INT, INTERIORES } from './interiores.js';

const ESCALA = ANCHO / ANCHO_INT;
const DURACION_SALTO = 0.4;

// Corazón de 5 x 4 que marca a quien ya dejó leer su mensaje.
const CORAZON = ['.x.x.', 'xxxxx', '.xxx.', '..x..'];

export function crearEscenaInterior({ casa, spritesFamilia, protagonista, leidos }) {
  const { personas, protagonista: posProta, mesa, album, ancho = ANCHO_INT } = casa.interior;
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = ALTO_INT;
  const q = lienzo.getContext('2d');
  q.imageSmoothingEnabled = false;
  const decorado = INTERIORES[casa.id];
  const saltos = new Map();
  let tiempo = 0;

  // Cámara horizontal para salas más anchas que la pantalla. Arranca
  // centrada en el álbum, si lo hay, o en la protagonista. El objetivo
  // permite desplazamientos suaves; el arrastre del dedo lo cancela.
  const camaraMax = ancho - ANCHO_INT;
  let camara = 0;
  let objetivoCamara = null;
  function moverCamara(x) {
    camara = Math.min(camaraMax, Math.max(0, x));
  }
  moverCamara((album ? (album.x + posProta.x) / 2 : posProta.x) - ANCHO_INT / 2);

  function alturaSalto(id) {
    if (!saltos.has(id)) return 0;
    const k = (tiempo - saltos.get(id)) / DURACION_SALTO;
    if (k >= 1) {
      saltos.delete(id);
      return 0;
    }
    return Math.round(Math.sin(k * Math.PI) * 4);
  }

  function dibujarPersona(persona, indice) {
    const sprite = spritesFamilia[persona.id];
    // Respiración: el cuerpo baja un píxel entero mientras los pies quedan
    // fijos. Se copian franjas sin escalar; escalar el sprite a una altura
    // fraccionaria lo remuestrearía y dejaría píxeles semitransparentes.
    const respiro = Math.floor(tiempo * 1.6 + (persona.compas ?? indice) * 0.37) % 2;
    const y = persona.y - alturaSalto(persona.id);
    const x = persona.x - (sprite.width >> 1);
    const pies = 3;
    const cuerpo = sprite.height - pies;
    q.fillStyle = 'rgba(30,15,10,0.3)';
    q.fillRect(persona.x - (sprite.width >> 1) + 1, persona.y - 1, sprite.width - 2, 2);
    q.drawImage(sprite, 0, cuerpo, sprite.width, pies, x, y - pies, sprite.width, pies);
    q.drawImage(sprite, 0, 0, sprite.width, cuerpo, x, y - sprite.height + respiro, sprite.width, cuerpo);

    if (leidos.has(`${casa.id}:${persona.id}`)) {
      const flota = Math.round(Math.sin(tiempo * 3 + indice) * 1);
      q.fillStyle = '#ff6b81';
      CORAZON.forEach((fila, fy) => [...fila].forEach((ch, fx) => {
        if (ch === 'x') q.fillRect(persona.x - 2 + fx, y - sprite.height - 7 + fy + flota, 1, 1);
      }));
    }
  }

  function dibujarProtagonista() {
    const sprite = protagonista.arriba[0];
    q.fillStyle = 'rgba(30,15,10,0.3)';
    q.fillRect(posProta.x - 4, posProta.y - 1, 8, 2);
    q.drawImage(sprite, posProta.x - (sprite.width >> 1), posProta.y - sprite.height);
  }

  // Atril con el álbum abierto: halo cálido que respira, chispas que suben
  // y una estrella flotante, para que sea lo primero que llama la atención.
  function dibujarAlbum() {
    const { x } = album;
    const y = album.y - alturaSalto(album.id);
    const pulso = 0.5 + Math.sin(tiempo * 2.2) * 0.5;
    const halo = q.createRadialGradient(x, y - 16, 1, x, y - 16, 22);
    halo.addColorStop(0, `rgba(255,220,130,${0.45 + pulso * 0.2})`);
    halo.addColorStop(1, 'rgba(255,220,130,0)');
    q.fillStyle = halo;
    q.fillRect(x - 22, y - 38, 44, 44);

    q.fillStyle = 'rgba(30,15,10,0.3)';
    q.fillRect(x - 7, y - 1, 14, 2);
    // Patas y travesaño del atril.
    q.fillStyle = '#5b3a24';
    q.fillRect(x - 6, y - 10, 2, 10);
    q.fillRect(x + 4, y - 10, 2, 10);
    q.fillRect(x - 5, y - 4, 10, 1);
    q.fillStyle = '#7a5236';
    q.fillRect(x - 8, y - 12, 16, 2);
    // Álbum abierto: tapas rojas, hojas crema, una foto y renglones.
    q.fillStyle = '#8b1a28';
    q.fillRect(x - 9, y - 19, 18, 8);
    q.fillStyle = '#fff4e0';
    q.fillRect(x - 8, y - 18, 7, 6);
    q.fillRect(x + 1, y - 18, 7, 6);
    q.fillStyle = '#d9cdb6';
    q.fillRect(x, y - 18, 1, 6);
    q.fillStyle = '#7d96b8';
    q.fillRect(x - 7, y - 17, 5, 3);
    q.fillStyle = '#e0b54a';
    q.fillRect(x - 7, y - 13, 5, 1);
    q.fillStyle = '#b9ad98';
    q.fillRect(x + 2, y - 17, 5, 1);
    q.fillRect(x + 2, y - 15, 4, 1);
    q.fillRect(x + 2, y - 13, 5, 1);

    // Chispas que suben desde las hojas.
    for (let i = 0; i < 5; i++) {
      const k = (tiempo * 0.5 + i / 5) % 1;
      q.globalAlpha = 1 - k;
      q.fillStyle = i % 2 ? '#ffe9a8' : '#ffd23f';
      q.fillRect(Math.round(x - 6 + ((i * 7) % 13) + Math.sin(tiempo * 2 + i) * 1.5), Math.round(y - 20 - k * 14), 1, 1);
    }
    q.globalAlpha = 1;

    // Estrella flotante de cinco píxeles con brillo.
    const ey = Math.round(y - 28 + Math.sin(tiempo * 2.5) * 1.5);
    q.fillStyle = 'rgba(255,230,150,0.35)';
    q.fillRect(x - 3, ey - 3, 7, 7);
    q.fillStyle = '#ffd23f';
    q.fillRect(x - 2, ey, 5, 1);
    q.fillRect(x, ey - 2, 1, 5);
    q.fillStyle = '#fff6cf';
    q.fillRect(x, ey, 1, 1);
  }

  // Flechas que laten en los bordes mientras queda sala por ver hacia ese
  // lado; indican que se puede deslizar sin necesidad de texto.
  function dibujarFlechas(p, cx) {
    const alfa = 0.55 + Math.sin(tiempo * 4) * 0.3;
    const y = ALTO * 0.62;
    p.save();
    p.globalAlpha = alfa;
    p.fillStyle = '#fff3cf';
    for (let i = 0; i < 6; i++) {
      if (cx > 0) p.fillRect(4 + i, y - i, 2, i * 2 + 1);
      if (cx < camaraMax) p.fillRect(ANCHO - 6 - i, y - i, 2, i * 2 + 1);
    }
    p.restore();
  }

  return {
    actualizar(dt) {
      tiempo += dt;
      if (objetivoCamara !== null) {
        const resta = objetivoCamara - camara;
        if (Math.abs(resta) < 0.5) {
          moverCamara(objetivoCamara);
          objetivoCamara = null;
        } else {
          moverCamara(camara + resta * Math.min(1, dt * 4));
        }
      }
    },

    dibujar(p) {
      decorado.fondo(q, tiempo, ancho);
      // Todo lo que se apoya en el piso se ordena por su base para que la
      // fila de adelante tape a la de atrás (y la mesa tape a quien está detrás).
      const capas = personas.map((persona, i) => ({ y: persona.y, dibujar: () => dibujarPersona(persona, i) }));
      capas.push({ y: posProta.y, dibujar: dibujarProtagonista });
      if (album) capas.push({ y: album.y, dibujar: dibujarAlbum });
      if (decorado.delante) capas.push({ y: mesa, dibujar: () => decorado.delante(q, tiempo) });
      capas.sort((a, b) => a.y - b.y).forEach((c) => c.dibujar());

      // La cámara se redondea a píxeles enteros del interior para que el
      // pixel art no se remuestree al desplazarse.
      const cx = Math.round(camara);
      p.imageSmoothingEnabled = false;
      p.drawImage(lienzo, cx, 0, ANCHO_INT, ALTO_INT, 0, 0, ANCHO, ALTO);
      if (camaraMax > 0) dibujarFlechas(p, cx);
    },

    // Desplaza la cámara siguiendo el dedo (dx en coordenadas del pueblo).
    desplazar(dx) {
      objetivoCamara = null;
      moverCamara(camara - dx / ESCALA);
    },

    // Lleva la cámara suavemente hasta el álbum y lo hace saltar.
    enfocarAlbum() {
      if (!album) return;
      objetivoCamara = Math.min(camaraMax, Math.max(0, album.x - ANCHO_INT / 2));
      saltos.set(album.id, tiempo);
    },

    // Devuelve la persona en el punto tocado (coordenadas del pueblo), dando
    // prioridad a quien está más adelante y, en la misma fila, a quien
    // quede más cerca del toque.
    tocar(x, y) {
      const ix = x / ESCALA + Math.round(camara);
      const iy = y / ESCALA;
      if (album && Math.abs(ix - album.x) <= 10 && iy >= album.y - 34 && iy <= album.y + 3) return album;
      const candidatas = [...personas].sort((a, b) => b.y - a.y || Math.abs(ix - a.x) - Math.abs(ix - b.x));
      return candidatas.find((persona) => {
        const sprite = spritesFamilia[persona.id];
        const medio = (sprite.width >> 1) + 2;
        return ix >= persona.x - medio && ix <= persona.x + medio && iy >= persona.y - sprite.height - 4 && iy <= persona.y + 3;
      }) ?? null;
    },

    saltar(id) {
      saltos.set(id, tiempo);
    },
  };
}
