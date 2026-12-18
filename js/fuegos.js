// Fuegos artificiales en pixel art para la celebración final. Cada casa lanza
// cohetes desde su techo que estallan en el cielo; las partículas son
// píxeles sueltos con gravedad y desvanecimiento, para mantener la estética
// del resto del pueblo.

import { altoTecho } from './pueblo.js';

const COLORES = [
  ['#ff5a5a', '#ffd0d0'],
  ['#ffd23f', '#fff4c2'],
  ['#4fd17a', '#d4ffe2'],
  ['#5ab0ff', '#d6ecff'],
  ['#ff8fd0', '#ffe0f3'],
  ['#c49bff', '#efe3ff'],
];

const GRAVEDAD = 22; // px/s² en las partículas de la explosión
const VIDA_PARTICULA = 1.5; // s

// Cada casa lanza ráfagas de varios cohetes escalonados (nunca a la vez).
const COHETES_POR_RAFAGA = 3;
const SEPARACION_RAFAGA = [0.22, 0.45]; // s entre cohetes de una ráfaga

// Intervalo entre ráfagas de una misma casa: más seguido al principio, para
// que el arranque se sienta como una celebración, y luego más pausado.
function intervalo(transcurrido) {
  const base = transcurrido < 4 ? 1.1 : 2.2;
  return base + Math.random() * base;
}

export function crearFuegos(casas) {
  const cohetes = [];
  const particulas = [];
  // Cohetes programados de las ráfagas en curso: { casa, espera }.
  const programados = [];
  let activo = false;
  let transcurrido = 0;
  // Próximo lanzamiento de cada casa, desfasados para que no salgan a la vez.
  let proximos = [];

  function origen(casa) {
    return { x: casa.x + casa.w / 2, y: casa.y - altoTecho(casa) };
  }

  function lanzar(casa) {
    const { x, y } = origen(casa);
    const altura = 10 + Math.random() * 34;
    const duracion = 0.9 + Math.random() * 0.4;
    cohetes.push({
      x: x + (Math.random() - 0.5) * 10,
      y,
      vx: (Math.random() - 0.5) * 14,
      vy: -(y - altura) / duracion,
      restante: duracion,
      colores: COLORES[Math.floor(Math.random() * COLORES.length)],
    });
  }

  function estallar(c) {
    const cantidad = 36 + Math.floor(Math.random() * 16);
    const rapidez = 30 + Math.random() * 18;
    for (let i = 0; i < cantidad; i++) {
      const angulo = (i / cantidad) * Math.PI * 2 + Math.random() * 0.2;
      const v = rapidez * (0.75 + Math.random() * 0.35);
      particulas.push({
        x: c.x,
        y: c.y,
        vx: Math.cos(angulo) * v,
        vy: Math.sin(angulo) * v,
        vida: VIDA_PARTICULA * (0.7 + Math.random() * 0.3),
        edad: 0,
        colores: c.colores,
      });
    }
    // Destello central breve.
    particulas.push({ x: c.x, y: c.y, vx: 0, vy: 0, vida: 0.15, edad: 0, destello: true, colores: c.colores });
  }

  return {
    get activo() {
      return activo;
    },

    iniciar() {
      if (activo) return;
      activo = true;
      transcurrido = 0;
      proximos = casas.map((_, i) => 0.15 + i * 0.3);
    },

    detener() {
      activo = false;
      cohetes.length = 0;
      particulas.length = 0;
      programados.length = 0;
    },

    actualizar(dt) {
      if (!activo) return;
      transcurrido += dt;
      casas.forEach((casa, i) => {
        proximos[i] -= dt;
        if (proximos[i] <= 0) {
          let espera = 0;
          for (let k = 0; k < COHETES_POR_RAFAGA; k++) {
            programados.push({ casa, espera });
            const [min, max] = SEPARACION_RAFAGA;
            espera += min + Math.random() * (max - min);
          }
          proximos[i] = intervalo(transcurrido);
        }
      });

      for (let i = programados.length - 1; i >= 0; i--) {
        programados[i].espera -= dt;
        if (programados[i].espera <= 0) {
          lanzar(programados[i].casa);
          programados.splice(i, 1);
        }
      }

      for (let i = cohetes.length - 1; i >= 0; i--) {
        const c = cohetes[i];
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.restante -= dt;
        if (c.restante <= 0) {
          estallar(c);
          cohetes.splice(i, 1);
        }
      }

      for (let i = particulas.length - 1; i >= 0; i--) {
        const q = particulas[i];
        q.edad += dt;
        if (q.edad >= q.vida) {
          particulas.splice(i, 1);
          continue;
        }
        // Rozamiento del aire: las chispas frenan y luego caen.
        q.vx *= 1 - 1.6 * dt;
        q.vy = q.vy * (1 - 1.6 * dt) + GRAVEDAD * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
      }
    },

    dibujar(p) {
      if (!activo) return;
      p.save();
      p.globalCompositeOperation = 'lighter';
      cohetes.forEach((c) => {
        p.fillStyle = '#fff2c2';
        p.fillRect(Math.round(c.x), Math.round(c.y), 1, 2);
        p.fillStyle = 'rgba(255,180,90,0.6)';
        p.fillRect(Math.round(c.x - c.vx * 0.03), Math.round(c.y + 2), 1, 2);
      });
      particulas.forEach((q) => {
        const k = q.edad / q.vida;
        if (q.destello) {
          p.fillStyle = `rgba(255,255,255,${1 - k})`;
          p.fillRect(Math.round(q.x) - 2, Math.round(q.y) - 2, 5, 5);
          return;
        }
        // Las chispas titilan al final de su vida.
        if (k > 0.7 && Math.random() < 0.4) return;
        p.globalAlpha = 1 - k * k;
        p.fillStyle = k < 0.25 ? q.colores[1] : q.colores[0];
        // Al principio cada chispa es un píxel de 2 x 2 para que la
        // explosión se lea bien en pantallas pequeñas; luego se afina.
        const tam = k < 0.45 ? 2 : 1;
        p.fillRect(Math.round(q.x), Math.round(q.y), tam, tam);
        // Estela corta en dirección contraria al movimiento.
        p.globalAlpha *= 0.45;
        p.fillRect(Math.round(q.x - q.vx * 0.05), Math.round(q.y - q.vy * 0.05), 1, 1);
      });
      p.restore();
    },
  };
}
