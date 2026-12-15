// Sprites en pixel art definidos como mapas de caracteres.
// Cada carácter se traduce a un color mediante una paleta; el punto ('.')
// es transparente. Se generan lienzos fuera de pantalla una sola vez y luego
// se dibujan con drawImage, lo que mantiene los píxeles nítidos y evita
// depender de archivos de imagen externos.

export function crearSprite(filas, paleta) {
  const alto = filas.length;
  const ancho = Math.max(...filas.map((f) => f.length));
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const g = lienzo.getContext('2d');
  filas.forEach((fila, y) => {
    [...fila].forEach((ch, x) => {
      const color = paleta[ch];
      if (!color) return;
      g.fillStyle = color;
      g.fillRect(x, y, 1, 1);
    });
  });
  return lienzo;
}

// Genera la versión reflejada horizontalmente, usada para caminar a la izquierda.
export function voltear(sprite) {
  const lienzo = document.createElement('canvas');
  lienzo.width = sprite.width;
  lienzo.height = sprite.height;
  const g = lienzo.getContext('2d');
  g.translate(sprite.width, 0);
  g.scale(-1, 1);
  g.drawImage(sprite, 0, 0);
  return lienzo;
}

// Paleta provisional de la protagonista. Se ajustará con la referencia
// fotográfica (color de pelo, tono de piel y ropa).
const PALETA_PROTAGONISTA = {
  w: '#ffffff', // pompón del gorro
  k: '#d6283a', // gorro
  K: '#a51c2c', // borde del gorro
  h: '#5a3825', // pelo
  H: '#3f2618', // sombra del pelo
  s: '#f2c9a0', // piel
  e: '#2b1d14', // ojos
  m: '#e58a8a', // mejillas
  r: '#f4f1e6', // bufanda
  c: '#2f6fb3', // abrigo
  C: '#22528a', // sombra del abrigo
  p: '#3a2f4a', // pantalón
  b: '#4a2f22', // botas
};

// Cuadros de 10 x 15 píxeles. El índice 0 es la pose quieta y el 1 el paso.
const FRENTE = [
  [
    '....ww....',
    '...KkkK...',
    '..kkkkkk..',
    '.KKKKKKKK.',
    '.hssssssh.',
    '.hsesseshH',
    '.hmssssmhH',
    'hhhrrrrhhH',
    'hHrrrrrrHH',
    'h.cccccc.H',
    '.scCccCcs.',
    '..cCccCc..',
    '..cccccc..',
    '...p..p...',
    '...b..b...',
  ],
  [
    '....ww....',
    '...KkkK...',
    '..kkkkkk..',
    '.KKKKKKKK.',
    '.hssssssh.',
    '.hsesseshH',
    '.hmssssmhH',
    'hhhrrrrhhH',
    'hHrrrrrrHH',
    'h.cccccc.H',
    '.scCccCcs.',
    '..cCccCc..',
    '..cccccc..',
    '..p....p..',
    '..b....bb.',
  ],
];

const ESPALDA = [
  [
    '....ww....',
    '...KkkK...',
    '..kkkkkk..',
    '.KKKKKKKK.',
    '.hhhhhhhh.',
    '.hHhhhhHh.',
    '.hhhhhhhh.',
    'hhhhhhhhhh',
    'hHhhhhhhHh',
    'hHcccccchH',
    '.sHccccHs.',
    '..cCccCc..',
    '..cccccc..',
    '...p..p...',
    '...b..b...',
  ],
  [
    '....ww....',
    '...KkkK...',
    '..kkkkkk..',
    '.KKKKKKKK.',
    '.hhhhhhhh.',
    '.hHhhhhHh.',
    '.hhhhhhhh.',
    'hhhhhhhhhh',
    'hHhhhhhhHh',
    'hHcccccchH',
    '.sHccccHs.',
    '..cCccCc..',
    '..cccccc..',
    '..p....p..',
    '.bb....b..',
  ],
];

const LADO = [
  [
    '...ww.....',
    '..KkkK....',
    '.kkkkkk...',
    'KKKKKKKK..',
    '.hhhssss..',
    '.hhhsses..',
    'HhhhssmS..',
    'Hhhhrrr...',
    'HHhrrrrr..',
    'HH.cccc...',
    'H..cCccs..',
    '...cCcc...',
    '...cccc...',
    '...p.p....',
    '...b.bb...',
  ],
  [
    '...ww.....',
    '..KkkK....',
    '.kkkkkk...',
    'KKKKKKKK..',
    '.hhhssss..',
    '.hhhsses..',
    'HhhhssmS..',
    'Hhhhrrr...',
    'HHhrrrrr..',
    'HH.cccc...',
    'H..cCccs..',
    '...cCcc...',
    '...cccc...',
    '..p...p...',
    '.bb...bb..',
  ],
];

// 'S' en la vista lateral es un píxel de piel para la nariz.
const PALETA_LADO = { ...PALETA_PROTAGONISTA, S: '#f2c9a0' };

export function crearProtagonista() {
  const lado = LADO.map((f) => crearSprite(f, PALETA_LADO));
  return {
    abajo: FRENTE.map((f) => crearSprite(f, PALETA_PROTAGONISTA)),
    arriba: ESPALDA.map((f) => crearSprite(f, PALETA_PROTAGONISTA)),
    derecha: lado,
    izquierda: lado.map(voltear),
  };
}
