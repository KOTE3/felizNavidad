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

// Paleta de la protagonista tomada de la referencia fotográfica: cabello
// largo castaño oscuro con puntas acarameladas, piel clara y ropa clara.
// El gorro usa un rosado más intenso que la bufanda para que ambos se
// distingan a tamaño reducido.
const PALETA_PROTAGONISTA = {
  w: '#fff5f8', // pompón
  k: '#d94a86', // gorro
  K: '#b5336a', // doblez del gorro
  h: '#4a2e1f', // cabello
  l: '#8a5a33', // transición hacia las puntas
  L: '#c48f58', // puntas color miel
  s: '#f3d3b8', // piel
  y: '#3a2419', // cejas
  e: '#2a1a12', // ojos
  m: '#efa6a3', // mejillas
  o: '#b85560', // sonrisa
  r: '#ef7fa2', // bufanda
  R: '#d25f86', // pliegue de la bufanda
  c: '#f4efe6', // abrigo
  C: '#d8cfc2', // sombra del abrigo
  p: '#4a5f8a', // pantalón
  b: '#6b4430', // botas
};

// Cuadros de 12 x 19 píxeles. El índice 0 es la pose quieta y el 1 el paso;
// solo cambian las dos últimas filas (piernas).
function conPaso(cuerpo, quieto, paso) {
  return [[...cuerpo, ...quieto], [...cuerpo, ...paso]];
}

// Los ojos ocupan dos píxeles de alto para que se lean como ojos y no como
// puntos sueltos; la sonrisa es una curva cerrada de dos filas.
const FRENTE = conPaso(
  [
    '.....ww.....',
    '....wwww....',
    '...kkkkkk...',
    '.kkkkkkkkkk.',
    '.KKKKKKKKKK.',
    '.hsyyssyysh.',
    '.hssssssssh.',
    'hhssessesshh',
    'hhsmessemshh',
    'hhssossosshh',
    'hhhssoosshhh',
    'hhhrrrrrrhhh',
    'hhRrrrrrrRhh',
    'hlcccRcccclh',
    'llcccRccccll',
    'LsccccccccsL',
    '.LccCccCccL.',
  ],
  ['...pp..pp...', '...bb..bb...'],
  ['...pp...pp..', '..bb....bb..'],
);

const ESPALDA = conPaso(
  [
    '.....ww.....',
    '....wwww....',
    '...kkkkkk...',
    '.kkkkkkkkkk.',
    '.KKKKKKKKKK.',
    '.hhhhhhhhhh.',
    'hhhhhhhhhhhh',
    'hhhhhhhhhhhh',
    'hhhhhhhhhhhh',
    'hhhhhhhhhhhh',
    'hRrhhhhhhrRh',
    'hchhhhhhhhch',
    'lchhlhhlhhcl',
    'lchlhhlhhlcl',
    'scLlLlLlLlcs',
    '.ccLlLLlLcc.',
    '..cccccccc..',
  ],
  ['...pp..pp...', '...bb..bb...'],
  ['..pp...pp...', '..bb....bb..'],
);

const LADO = conPaso(
  [
    '....ww......',
    '...wwww.....',
    '..kkkkkk....',
    '.kkkkkkkk...',
    'KKKKKKKKKK..',
    '.hhhhhhyys..',
    'hhhhhhsssss.',
    'hhhhhhssess.',
    'hhhhhhsmess.',
    'hhhhhhsssos.',
    'hhhhhhhsss..',
    'hhhhhrrrrr..',
    'hhhhRrrrr...',
    'lhhhccRcc...',
    'llhhccRccc..',
    'LlLlcccccs..',
    '.LLccCccc...',
  ],
  ['....pp.pp...', '....bb.bb...'],
  ['...pp...pp..', '..bb....bb..'],
);

export function crearProtagonista() {
  const lado = LADO.map((f) => crearSprite(f, PALETA_PROTAGONISTA));
  return {
    abajo: FRENTE.map((f) => crearSprite(f, PALETA_PROTAGONISTA)),
    arriba: ESPALDA.map((f) => crearSprite(f, PALETA_PROTAGONISTA)),
    derecha: lado,
    izquierda: lado.map(voltear),
  };
}
