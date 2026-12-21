// Sprites de los familiares, de frente, dibujados a partir de fotografías de
// referencia. Todos miden 12 px de ancho (las parejas, 24); la altura varía
// según la edad.
// Claves de paleta compartidas:
//   h/H cabello y sombra o canas · s piel · y cejas · e ojos · o boca
//   w dientes · m mejillas · g barba · t/T prenda superior y sombra
//   u/U prenda interior · k cuello · a/x accesorios · p pantalón · b zapatos

import { crearSprite } from './sprites.js';

const BASE = { e: '#2a1a12', o: '#b85560', w: '#ffffff', m: '#efa6a3' };

export const FAMILIA = {
  // Casa de la familia de mamá -------------------------------------------------
  mama: {
    paleta: {
      ...BASE, h: '#3b2a22', s: '#d9a780', y: '#3b2a22', a: '#e2b84a',
      t: '#7a7c84', T: '#5c5e66', p: '#2f3545', b: '#3a2a22',
    },
    filas: [
      '....hhhh....',
      '....hhhh....',
      '...hhhhhh...',
      '..hhhhhhhh..',
      '..hssssssh..',
      '..syyssyys..',
      '.sssessesss.',
      '.assessessa.',
      '..ssossoss..',
      '...ssooss...',
      '....ssss....',
      '.TTttttttTT.',
      'TTttttttttTT',
      'tttttttttttt',
      'ttTTTTTTTTtt',
      'ttTTTTTTTTtt',
      'ssTTTTTTTTss',
      '..pppppppp..',
      '..pp....pp..',
      '..bb....bb..',
    ],
  },
  vladimir: {
    paleta: {
      ...BASE, h: '#241914', s: '#c58b62', y: '#241914',
      t: '#4b5a3f', T: '#3a4730', u: '#8a8e96', U: '#6e727a', p: '#4a5f8a', b: '#2a2a2a',
    },
    filas: [
      '...hhhhhh...',
      '..hhhhhhhh..',
      '..hhhhhhhhh.',
      '..hssssssh..',
      '..syyssyys..',
      '.sssessesss.',
      '..ssessess..',
      '..ssossoss..',
      '...ssooss...',
      '....ssss....',
      '.ttTuuuuTtt.',
      'tttTuUuuTttt',
      'tttTuuUuTttt',
      'tttTuuuuTttt',
      'tttTuUuuTttt',
      'sstTuuuuTtss',
      '..pppppppp..',
      '..ppp..ppp..',
      '..bbb..bbb..',
    ],
  },
  jose: {
    paleta: {
      ...BASE, h: '#1f1a1c', H: '#34303d', s: '#efcdb0', y: '#1f1a1c', a: '#c9c3b8',
      t: '#f4f1ea', T: '#d6d0c4', k: '#ffffff', p: '#2f3545', b: '#3a3a3a',
    },
    filas: [
      '..h.hh.hh...',
      '..hhhhhhhh..',
      '.hhHhhhhHhh.',
      '.hhhhhhhhhh.',
      '..shhhhhhs..',
      '..syyssyys..',
      '.sssessesss.',
      '..ssessess..',
      '..ssossoss..',
      '...ssooss...',
      '....ssss....',
      '.ttkkttkktt.',
      'tttttatttttt',
      'tTtttattttTt',
      'tTtttattttTt',
      'sstttattttss',
      '..pppppppp..',
      '..ppp..ppp..',
      '..bbb..bbb..',
    ],
  },
  isabela: {
    paleta: {
      ...BASE, h: '#3a2a22', s: '#f0cfb4', y: '#4a362c',
      t: '#f4f1ea', T: '#d6d0c4', p: '#7d9cc4', b: '#e8e4dc',
    },
    // Pelo largo y suelto que cae por los lados hasta la cintura.
    filas: [
      '...hhhhhh...',
      '..hhhhhhhh..',
      '.hhsssssshh.',
      '.hsyyssyysh.',
      '.hssessessh.',
      '.hssessessh.',
      '.hsmossomsh.',
      '.hhssoosshh.',
      '.hhhsssshhh.',
      '.htttttttth.',
      '.htttttttth.',
      '.hTttttttTh.',
      '.stttttttts.',
      '...pppppp...',
      '...pp..pp...',
      '...bb..bb...',
    ],
  },

  // Beagle sentado de frente, con collar navideño y cascabel.
  albertoSimon: {
    paleta: {
      e: '#2a1a12', c: '#c98a4f', C: '#a86b36', w: '#f6f0e6', W: '#dcd3c4',
      n: '#3a2420', r: '#d6283a', y: '#ffd23f',
    },
    filas: [
      '...cccccc...',
      '..cccwwccc..',
      '.CcecwwcecC.',
      '.CccwwwwccC.',
      '.CCcwnnwcCC.',
      '..C.wwww.C..',
      '...rrryrr...',
      '..cwwwwwwc..',
      '..cwwwwwwcc.',
      '..cwwwwwwc..',
      '..wW.ww.Ww..',
    ],
  },

  // Casa de la familia de papá -------------------------------------------------
  // Pelo ondulado a los hombros, aretes dorados y vestido rosado.
  nerea: {
    paleta: {
      ...BASE, h: '#3a2620', s: '#ecc4a4', y: '#3a2620', a: '#d9a93a',
      t: '#c97a80', T: '#a8606a', b: '#6a5a4a',
    },
    filas: [
      '...hhhhhh...',
      '..hhhhhhhh..',
      '.hhhssssshh.',
      '.hsyyssyysh.',
      '.hssessessh.',
      '.hssessessh.',
      '.hsowwwwosh.',
      'hassoooossah',
      '..h.ssss.h..',
      '....ssss....',
      '..tttttttt..',
      '.stttttttts.',
      '.stTttttTts.',
      '.stttttttts.',
      '..tTttttTtss',
      '..tttttttt..',
      '...ss..ss...',
      '...ss..ss...',
      '...bb..bb...',
    ],
  },
  // Pelo corto oscuro, camisa rosada y bermuda beige.
  fercho: {
    paleta: {
      ...BASE, h: '#1f1a1c', s: '#d9a87f', y: '#1f1a1c',
      t: '#f2a7b3', T: '#d98a98', k: '#fbd3da', p: '#c9b48f', b: '#4a4f55',
    },
    filas: [
      '...hhhhhh...',
      '..hhhhhhhh..',
      '..hhhhhhhh..',
      '..hssssssh..',
      '..syyssyys..',
      '.sssessesss.',
      '..ssessess..',
      '..sowwwwos..',
      '...soooos...',
      '....ssss....',
      '.tttkkkkttt.',
      'tttttttttttt',
      'ttTtttttTttt',
      'tttttttttttt',
      'ssTttttttTss',
      '..pppppppp..',
      '..ppp..ppp..',
      '..ss....ss..',
      '..bb....bb..',
    ],
  },
  // Pelo largo ondulado con puntas más claras, blusa crema y collar.
  johis: {
    paleta: {
      ...BASE, h: '#4a2a1e', H: '#7a4a30', s: '#e2b38e', y: '#3a2018', a: '#e8e4dc',
      t: '#efe6d4', T: '#d8ccb4', p: '#3a3f55', b: '#5a3a2a',
    },
    filas: [
      '...hhhhhh...',
      '..hhhhhhhh..',
      '.hhhssssshh.',
      '.hsyyssyysh.',
      '.hssessessh.',
      '.hssessessh.',
      'hhsowwwwoshh',
      'hhssoooosshh',
      'hhhhsssshhhh',
      'hhtttatttthh',
      'hHttttttttHh',
      'hHttttttttHh',
      'HstTttttTtsH',
      '.stttttttts.',
      '..tttttttt..',
      '..pppppppp..',
      '..ppp..ppp..',
      '..ppp..ppp..',
      '..bbb..bbb..',
    ],
  },
  // Pelo oscuro despeinado, barba y saco verde azulado.
  tioNere: {
    paleta: {
      ...BASE, h: '#241a16', s: '#d0a07a', y: '#241a16', g: '#2a1f1a',
      t: '#2f6f7a', T: '#24565e', p: '#3a3d45', b: '#2a2a2a',
    },
    filas: [
      '..hhhhhhh...',
      '.hhhhhhhhh..',
      '.hhhhhhhhhh.',
      '..hssssssh..',
      '..syyssyys..',
      '.sssessesss.',
      '..ssessess..',
      '..gsowwosg..',
      '..ggsoosgg..',
      '...gggggg...',
      '....ssss....',
      '.tttttttttt.',
      'tttttttttttt',
      'tTttttttttTt',
      'tTttttttttTt',
      'ssttttttttss',
      '..pppppppp..',
      '..ppp..ppp..',
      '..bbb..bbb..',
    ],
  },
  // Yorkshire de frente: cabeza dorada, lomo negro, moño rosado y arnés.
  abby: {
    paleta: {
      e: '#1a1414', c: '#b8793a', C: '#8a5428', k: '#2a2420', n: '#1a1414',
      r: '#d6283a', w: '#f4f1e6', m: '#ff8fd0',
    },
    filas: [
      '.C...mm...C.',
      '.Cc.cmmc.cC.',
      '.CccccccccC.',
      '.cceccccecc.',
      '..cccnnccc..',
      '..cCccccCc..',
      '..rwrwrwrw..',
      '.kkcccccckk.',
      '.kkcccccckk.',
      '..kc.cc.ck..',
      '..cc.cc.cc..',
    ],
  },
  // Sostiene una cajita de regalo: guarda varios mensajes con título.
  karol: {
    paleta: {
      ...BASE, h: '#2a1c16', s: '#d8a47c', y: '#2a1c16', a: '#d9a93a',
      t: '#f6f3ee', T: '#dcd6cc', p: '#3a3f55', b: '#5a3a2a',
      r: '#d6283a', R: '#a81e2c', q: '#ffd23f',
    },
    filas: [
      '...hhhhhh...',
      '..hhhhhhhh..',
      '.hhhhhhhhhh.',
      '.hhhssssshh.',
      '.hsyyssyysh.',
      '.hssessessh.',
      '.hssessessh.',
      'hhsowwwwoshh',
      'hhssoooosshh',
      'hahssssssahh',
      'hhhtssssthhh',
      'httttqqtttth',
      'tttrrqqrrttt',
      'tTsrrqqrrsTt',
      'tTsRRqqRRsTt',
      'tTttttttttTt',
      '..pppppppp..',
      '..ppp..ppp..',
      '..bbb..bbb..',
    ],
  },
  abuela: {
    paleta: {
      ...BASE, h: '#6b4a36', H: '#a39a92', s: '#d9a582', y: '#5a3e2e',
      t: '#d9cdb6', T: '#bfb29a', x: '#4a4040', u: '#e2553a', p: '#4a3f3a', b: '#3a2a22',
    },
    filas: [
      '...hhhhhh...',
      '..hhHhhhhh..',
      '.hhhhhhhHhh.',
      '.hhhssssshh.',
      '.hsyyssyysh.',
      '.hssessessh.',
      '.hssessessh.',
      '.hsmossomsh.',
      'hhhssoosshhh',
      'hhh.ssss.hhh',
      '.tttuuuuttt.',
      'txttuuuuttxt',
      'tttTuuuuTttt',
      'tttTuuuuTttt',
      'txtTuuuuTtxt',
      'sstTuuuuTtss',
      '..pppppppp..',
      '..ppp..ppp..',
      '..bbb..bbb..',
    ],
  },
  abuelo: {
    paleta: {
      ...BASE, H: '#cfc8bf', s: '#d6a57f', y: '#8a8079', g: '#c4bcb2',
      t: '#2e3138', T: '#1f2228', u: '#b9cde6', p: '#3a3d45', b: '#1f1f1f',
    },
    filas: [
      '...ssssss...',
      '..ssssssss..',
      '.HssssssssH.',
      '.HssssssssH.',
      '.HsyyssyysH.',
      '.sssessesss.',
      '..ssessess..',
      '..gsossosg..',
      '..ggsoosgg..',
      '...gggggg...',
      '....ssss....',
      '.ttTuuuuTtt.',
      'tttTuuuuTttt',
      'tttTtuutTttt',
      'ttttTuuTtttt',
      'sstttTTtttss',
      '..pppppppp..',
      '..ppp..ppp..',
      '..bbb..bbb..',
    ],
  },
  martina: {
    paleta: {
      ...BASE, h: '#2a1c18', s: '#e8bf9b', y: '#2a1c18', x: '#dfe4ec', a: '#f3eaee',
      t: '#f6f3ee', T: '#dcd6cc', b: '#e8e4dc',
    },
    filas: [
      '...hhhhhh...',
      '..hhhhhhxh..',
      '.hhsssssshh.',
      '.hsyyssyysh.',
      'hhssessesshh',
      'hhssessesshh',
      'hhsowwwwoshh',
      'hhssoooosshh',
      'hhhhsssshhhh',
      'hhattttttahh',
      'hhttaaaatthh',
      'ssttttttttss',
      '.tttttttttt.',
      '.tTttttttTt.',
      '...ss..ss...',
      '...bb..bb...',
    ],
  },
  santiago: {
    paleta: {
      ...BASE, h: '#2a1f1a', s: '#e3b48f', y: '#2a1f1a',
      t: '#7d8088', k: '#3a7bd5', p: '#2f3545', b: '#3a3a3a',
    },
    filas: [
      '...hhhhhh...',
      '..hhhhhhhh..',
      '..hhhhhhhh..',
      '..hssssssh..',
      '.sssessesss.',
      '..ssessess..',
      '..sowwwwos..',
      '...soooos...',
      '..kkkkkkkk..',
      '.tttttttttt.',
      '.stttttttts.',
      '...pp..pp...',
      '...bb..bb...',
    ],
  },

  // Casa del novio: ambos con ropa navideña -------------------------------------
  // Gorro de Papá Noel sobre el pelo rizado y saco rojo con un pino.
  sebastian: {
    paleta: {
      ...BASE, R: '#d6283a', W: '#f4f1e6', h: '#1f1a1c', s: '#f0cfb4', y: '#1f1a1c',
      t: '#c8303c', T: '#9e2530', x: '#f4f1e6', g: '#2e8b4a', p: '#3f557d', b: '#3a2a22',
    },
    filas: [
      '........WW..',
      '....RRRRWW..',
      '...RRRRRR...',
      '..WWWWWWWW..',
      '.hhsssssshh.',
      '.hsyyssyysh.',
      '.sssessesss.',
      '..ssessess..',
      '..sowwwwos..',
      '...soooos...',
      '....ssss....',
      '.ttxttttxtt.',
      'tttttggttttt',
      'ttttggggtttt',
      'txtxtxtxtxtx',
      'ssTTTTTTTTss',
      '..pppppppp..',
      '..ppp..ppp..',
      '..bbb..bbb..',
    ],
  },
  // Saco verde con copo de nieve, bufanda a rayas y acebo en el pelo.
  mamaNovio: {
    paleta: {
      ...BASE, h: '#b8a284', H: '#d6c6a8', s: '#efc9ae', y: '#8a7458', e: '#3e4f60',
      g: '#2e8b4a', r: '#d6283a', u: '#d6283a', U: '#f4f1e6',
      t: '#2e7a4a', x: '#f4f1e6', p: '#3a3f55', b: '#5a3a2a',
    },
    filas: [
      '...hhhhhh...',
      '..hHhhhhhgr.',
      '.hhhhhhhhhg.',
      '.hhsssssshh.',
      '.hsyyssyysh.',
      '.hssessessh.',
      '.hssessessh.',
      '.hsmossomsh.',
      '.hhssoosshh.',
      '..hhsssshh..',
      '.uUuUuUuUuu.',
      'tttuUttttttt',
      'tttUuttxtttt',
      'tttuUtxxxttt',
      'tttttttxtttt',
      'ssttttttttss',
      '..pppppppp..',
      '..ppp..ppp..',
      '..bbb..bbb..',
    ],
  },
};

// Parejas que aparecen juntas en un solo sprite (izquierda, derecha). Las
// manos de ambos quedan en la misma fila y se tocan en el borde común.
const PAREJAS = {
  ferchoNerea: ['nerea', 'fercho'],
};

function unirPareja(izq, der) {
  const lienzo = document.createElement('canvas');
  lienzo.width = izq.width + der.width;
  lienzo.height = Math.max(izq.height, der.height);
  const q = lienzo.getContext('2d');
  q.drawImage(izq, 0, lienzo.height - izq.height);
  q.drawImage(der, izq.width, lienzo.height - der.height);
  return lienzo;
}

export function crearSpritesFamilia() {
  const sprites = Object.fromEntries(
    Object.entries(FAMILIA).map(([id, { filas, paleta }]) => [id, crearSprite(filas, paleta)]),
  );
  for (const [id, [izq, der]] of Object.entries(PAREJAS)) sprites[id] = unirPareja(sprites[izq], sprites[der]);
  return sprites;
}
