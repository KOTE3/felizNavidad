// Lógica pura del rompecabezas de regalos deslizantes, sin dependencias del
// navegador para poder reutilizarla en la generación y validación de niveles.
//
// El tablero es de TAM x TAM. Cada pieza ocupa `largo` celdas a partir de
// (f, c) en su eje ('h' horizontal, 'v' vertical) y solo se desplaza a lo
// largo de ese eje. La pieza 0 es siempre el trineo (vertical, largo 2) y el
// nivel se resuelve cuando llega a la fila 0, frente a la puerta.

export const TAM = 6;

export function celdasDe(pieza) {
  const celdas = [];
  for (let k = 0; k < pieza.largo; k++) {
    celdas.push(pieza.eje === 'h' ? { f: pieza.f, c: pieza.c + k } : { f: pieza.f + k, c: pieza.c });
  }
  return celdas;
}

export function ocupacion(piezas) {
  const grilla = Array.from({ length: TAM }, () => Array(TAM).fill(-1));
  piezas.forEach((p, i) => celdasDe(p).forEach(({ f, c }) => {
    grilla[f][c] = i;
  }));
  return grilla;
}

// Rango de desplazamientos válidos de una pieza: { min, max } en celdas,
// donde min <= 0 <= max.
export function rangoMovimiento(piezas, i, grilla = ocupacion(piezas)) {
  const p = piezas[i];
  let min = 0;
  let max = 0;
  if (p.eje === 'h') {
    while (p.c + min - 1 >= 0 && grilla[p.f][p.c + min - 1] === -1) min--;
    while (p.c + p.largo + max < TAM && grilla[p.f][p.c + p.largo + max] === -1) max++;
  } else {
    while (p.f + min - 1 >= 0 && grilla[p.f + min - 1][p.c] === -1) min--;
    while (p.f + p.largo + max < TAM && grilla[p.f + p.largo + max][p.c] === -1) max++;
  }
  return { min, max };
}

export function aplicar(piezas, i, delta) {
  return piezas.map((p, j) => {
    if (j !== i) return p;
    return p.eje === 'h' ? { ...p, c: p.c + delta } : { ...p, f: p.f + delta };
  });
}

export function resuelto(piezas) {
  return piezas[0].f === 0;
}

function clave(piezas) {
  return piezas.map((p) => (p.eje === 'h' ? p.c : p.f)).join(',');
}

// Búsqueda en anchura sobre estados del tablero. Un movimiento es deslizar
// una pieza cualquier cantidad de celdas. Devuelve la cantidad mínima de
// movimientos y el primer movimiento de una solución óptima.
export function resolver(inicial, limite = 120000) {
  if (resuelto(inicial)) return { dist: 0, primero: null };
  const vistos = new Set([clave(inicial)]);
  let frontera = [{ piezas: inicial, primero: null }];
  let dist = 0;
  while (frontera.length && vistos.size < limite) {
    dist++;
    const siguiente = [];
    for (const estado of frontera) {
      const grilla = ocupacion(estado.piezas);
      for (let i = 0; i < estado.piezas.length; i++) {
        const { min, max } = rangoMovimiento(estado.piezas, i, grilla);
        for (let d = min; d <= max; d++) {
          if (d === 0) continue;
          const nuevo = aplicar(estado.piezas, i, d);
          const k = clave(nuevo);
          if (vistos.has(k)) continue;
          vistos.add(k);
          const primero = estado.primero ?? { i, delta: d };
          if (resuelto(nuevo)) return { dist, primero };
          siguiente.push({ piezas: nuevo, primero });
        }
      }
    }
    frontera = siguiente;
  }
  return null;
}
