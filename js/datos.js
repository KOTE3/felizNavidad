// Datos del mundo: dimensiones lógicas, casas, familias y caminos.
// Se mantienen separados de la lógica para poder editar textos y nombres
// sin tocar el código del juego.

// Resolución lógica del mundo en píxeles de pixel art (formato vertical).
export const ANCHO = 180;
export const ALTO = 320;

// Línea del horizonte: por encima se dibuja el cielo nocturno.
export const HORIZONTE = 48;

// Punto de partida del personaje, frente al árbol de la plaza.
export const PLAZA = { x: 90, y: 236 };

// Texto que se muestra mientras un familiar no tenga mensaje asignado.
export const MENSAJE_PENDIENTE = 'Muy pronto aquí habrá un mensaje especial para ti.';

// Cada casa define su posición (esquina superior izquierda de la pared),
// su paleta y el camino que la une con la plaza. El primer punto del camino
// es siempre la plaza y el último es el punto frente a la puerta.
export const CASAS = [
  {
    id: 'mama',
    etiqueta: 'Casa de mamá',
    titulo: 'La casa de la familia de mamá',
    x: 10, y: 132, w: 46, h: 34,
    pared: '#f1d3c2', paredSombra: '#d4ab98',
    techo: '#c23b3b', techoSombra: '#8b2430',
    puerta: '#7a4a2a',
    miembros: ['Mamá', 'Pareja de mamá', 'Hermano', 'Hermana'],
    camino: [PLAZA, { x: 62, y: 216 }, { x: 33, y: 194 }, { x: 33, y: 176 }],
    // Rompecabezas que hay que resolver antes de poder recorrer el camino.
    rompecabezas: { tipo: 'luces', niveles: [{ tam: 4 }, { tam: 5 }] },
    // Interior: posiciones en el lienzo de 90 x 160 (y = punto de apoyo de
    // los pies). El sprite de cada persona se define en js/familia.js.
    interior: {
      protagonista: { x: 45, y: 154 },
      personas: [
        { id: 'mama', nombre: 'Mamá', x: 33, y: 118, mensaje: '' },
        { id: 'vladimir', nombre: 'Vladmir', x: 52, y: 117, mensaje: '' },
        { id: 'isabela', nombre: 'Isabela', x: 20, y: 136, mensaje: '' },
        { id: 'albertoSimon', nombre: 'Alberto Simón', x: 45, y: 133, mensaje: '' },
        { id: 'jose', nombre: 'Jose', x: 70, y: 137, mensaje: '' },
      ],
    },
  },
  {
    id: 'papa',
    etiqueta: 'Casa de papá',
    titulo: 'La casa de la familia de papá',
    x: 124, y: 132, w: 46, h: 34,
    pared: '#c99a6b', paredSombra: '#a87a4f',
    techo: '#2f7a4f', techoSombra: '#1d5236',
    puerta: '#5b3620',
    miembros: ['Papá', 'Pareja de papá', 'Hermana', 'Hermano', 'Abuelita', 'Abuelito'],
    camino: [PLAZA, { x: 118, y: 216 }, { x: 147, y: 194 }, { x: 147, y: 176 }],
    rompecabezas: {
      tipo: 'hielo',
      niveles: [
        { cols: 7, filas: 8, obstaculos: 9, minimo: 4 },
        { cols: 8, filas: 9, obstaculos: 14, minimo: 6 },
      ],
    },
    // La mesa servida está contra la pared del fondo; la familia se para
    // delante en dos filas para que todos se vean completos.
    interior: {
      protagonista: { x: 55, y: 156 },
      personas: [
        { id: 'abuela', nombre: 'Abuela', x: 24, y: 120, mensaje: '' },
        { id: 'abuelo', nombre: 'Abuelo', x: 45, y: 119, mensaje: '' },
        { id: 'papa', nombre: 'Papá', x: 66, y: 120, mensaje: '' },
        { id: 'karol', nombre: 'Tía Karol', x: 14, y: 142, mensaje: '' },
        { id: 'santiago', nombre: 'Santiago', x: 34, y: 147, mensaje: '' },
        { id: 'martina', nombre: 'Martina', x: 77, y: 141, mensaje: '' },
      ],
    },
  },
  {
    id: 'novio',
    etiqueta: 'Casa del novio',
    titulo: 'La casa de tu novio',
    x: 66, y: 76, w: 48, h: 34,
    pared: '#b9cbe3', paredSombra: '#8ea5c6',
    techo: '#3b4f8f', techoSombra: '#273566',
    puerta: '#6b3f2a',
    miembros: ['Tu novio', 'Mamá de tu novio'],
    camino: [PLAZA, { x: 90, y: 118 }],
    // Los niveles se eligen al azar dentro de cada grupo de dificultad
    // (ver js/rompecabezas/regalos-niveles.js).
    rompecabezas: { tipo: 'regalos', niveles: [{ grupo: 'facil' }, { grupo: 'dificil' }] },
    interior: {
      protagonista: { x: 45, y: 154 },
      personas: [
        { id: 'sebastian', nombre: 'Sebastián', x: 36, y: 124, mensaje: '' },
        { id: 'mamaNovio', nombre: 'Mamá de Sebastián', x: 56, y: 124, mensaje: '' },
      ],
    },
  },
];

// Decoración fija del pueblo (pinos y faroles), en coordenadas lógicas
// del punto de apoyo en el suelo.
export const PINOS = [
  { x: 20, y: 100 }, { x: 160, y: 100 }, { x: 36, y: 86 }, { x: 146, y: 84 },
  { x: 12, y: 230 }, { x: 168, y: 232 }, { x: 26, y: 300 }, { x: 156, y: 302 },
  { x: 44, y: 254 }, { x: 138, y: 256 },
];

export const FAROLES = [
  { x: 80, y: 160 }, { x: 101, y: 186 }, { x: 50, y: 212 }, { x: 131, y: 212 },
];
