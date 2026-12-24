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
    // Sala del doble del ancho visible, como la de la familia de papá: la
    // familia se reúne delante de la mesa servida.
    interior: {
      ancho: 180,
      protagonista: { x: 100, y: 156 },
      personas: [
        { id: 'mama', nombre: 'Mamá', x: 90, y: 118, mensaje: 'Hija, me siento muy orgullosa de todos tus logros. Sigue adelante, que siempre estaré allí para apoyarte.' },
        { id: 'vladimir', nombre: 'Vladimir', x: 110, y: 117, mensaje: 'Quiero que sepas que creo mucho en ti y en todo lo que eres capaz de lograr. La vida no siempre será fácil, pero nunca dudes de tus capacidades. Sigue adelante, lucha por tus sueños.' },
        { id: 'isabela', nombre: 'Isabela', x: 70, y: 137, mensaje: 'Hermana, quiero que sepas que eres muy importante para mí. Eres mi ejemplo a seguir.' },
        { id: 'albertoSimon', nombre: 'Alberto Simón', x: 106, y: 135, mensaje: 'Aunque no pueda acompañarte en todas tus aventuras, siempre tienes un lugar en mi corazón.' },
        { id: 'jose', nombre: 'Jose', x: 128, y: 138, mensaje: 'Natalia de las Lomas, te quiero mucho y te admiro por todo lo que has logrado. Siempre puedes contar conmigo.' },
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
    // Familia numerosa: la sala mide el doble del ancho visible y la cámara
    // se desplaza deslizando el dedo. La mesa servida está contra la pared
    // del fondo; la familia se para delante en dos filas para verse completa.
    interior: {
      ancho: 180,
      protagonista: { x: 76, y: 156 },
      // Álbum en memoria del papá: un atril iluminado en el centro de la
      // sala. Al tocarlo pasan las fotos una a una y al final aparece un
      // sobre cerrado con el mensaje de la familia. Las fotos se guardan en
      // fotos/papa/ (rutas relativas a index.html).
      album: {
        id: 'album',
        x: 107,
        y: 143,
        // Portada: la tapa del álbum de bebé de Natalia.
        portada: 'fotos/papa/portada.jpg',
        fotos: Array.from({ length: 10 }, (_, i) => `fotos/papa/${String(i + 1).padStart(2, '0')}.jpg`),
        titulo: 'Un mensaje para ti',
        mensaje: 'Natis, queremos que recuerdes algo: tu papá te amó con todo su corazón. Para él eras "la niña de sus ojos", y ese amor no se fue con él: vive en ti.\n\nEstamos seguros de que estaría muy orgulloso de la mujer que eres, de la nobleza, del gran corazón que tienes y de todo lo que vas a lograr.\n\nCuando lo extrañes, recuerda que su amor y el nuestro siguen contigo, siempre.',
      },
      personas: [
        // Tía Nere y Tío Fercho están de la mano: van a 12 px (el ancho de un
        // sprite) y comparten compás de respiración para que no se suelten.
        { id: 'nerea', nombre: 'Tía Nere', x: 38, y: 120, compas: 0, mensaje: [
          'Hola Natica,',
          'Te mando muchos abracitos desde Gran Canaria, al sol 😊',
          'Tu tía siempre te tiene presente y te queremos mucho. ¡Disfruta la sorpresa! 🥰',
        ].join('\n\n') },
        { id: 'fercho', nombre: 'Tío Fercho', x: 50, y: 120, compas: 0, mensaje: [
          'Hola Natica, aquí su Tío Fercho. Tenemos la oportunidad de enviarle un mensajito y yo por mi parte quiero expresarle lo mucho que usted es y ha sido para la familia Legarda Garzón. Llegaste a nuestras vidas de sorpresa, pero qué sorpresa más linda la que nos diste. Eras muy linda cuando pequeñita (ahora más, que quede claro), y nos dabas mucha alegría en nuestros días; siempre estábamos felices de tenerla en nuestra casa.',
          'Recuerdo que le pedíamos el carro al abuelo para ir por usted y su mamá, y poder pasar tiempo con ustedes en casa. Hubo una época, de pequeñita, en que también era muy lindo verla porque era un retrato de la mamá Tere, muy linda.',
          'Usted, mamita, fue la primera en llegar a nuestras vidas: convirtió a mis papás en abuelos, y a nosotros también nos convirtió en tíos. Desde allí, mamita, nos cambió la vida y empezamos a vivirla de manera diferente. Teníamos una pequeñita en nuestra casa que nos daba luz, alegría y amor. Mil historias y recuerdos a través de los años, que se han quedado en nuestros corazones como un tesoro preciado.',
          'Ahora de grande no es distinto, sigues llenando nuestra vida de amor. Aunque vivimos lejos, y muchas veces me siento mal de no estar allí, el estar lejos no quita que siempre esté cerca de corazón, ya que mi ser y mi vida giran alrededor de todos ustedes.',
          'La vida nos premió con su existencia, y mija, de corazón le deseo lo mejor. Mientras Dios lo permita estaremos junto a usted, y usted es lo más bonito que mi hermano nos dejó aquí en la tierra. Lo es todo para nosotros, mamita, y siempre estaremos todos aquí para lo que necesite. Es y será nuestra luz. La queremos mucho, mija.',
        ].join('\n\n') },
        { id: 'abuela', nombre: 'Abuelita Tere', x: 74, y: 120, mensaje: [
          'Nática de mi vida, sabe que siempre será nuestra chiquita.',
          'Usted es una personita muy especial en nuestras vidas y me siento muy orgullosa de todo lo que ha logrado; siempre será un pedacito de mi corazón.',
          'La amo, bendiciones mijita.',
        ].join('\n\n') },
        { id: 'abuelo', nombre: 'Abuelo', x: 96, y: 119, mensaje: 'Natica, nunca dude de lo mucho que la quiero. Camine con valentía, incluso cuando el camino sea difícil. Confíe en usted, cuide sus sueños y recuerde lo especial que es. Tiene fuerza para superar los retos y un corazón capaz de lograr cosas hermosas. Siga adelante y no olvide que le ofrecemos todo el respaldo que necesite.' },
        { id: 'johis', nombre: 'Tía Johis', x: 118, y: 120, mensaje: [
          'Princesita, mi Natis, quiero que sepas lo orgullosa que me siento de ti. No hay palabras suficientes para expresar todo el amor que te tengo y lo importante que eres en mi vida.',
          'Tú me convertiste en tía. Mi hermano me dio el privilegio de conocerte de primera; aunque tenía celos, pues yo también era chiquita, jajaja, desde el momento en que llegaste todo cambió en nuestras vidas. Llegaste para llenarlas de alegría, de ternura y de un amor que no sabíamos que nos faltaba. Desde entonces, cada sonrisa tuya, cada logro, cada pequeño momento compartido se ha vuelto un recuerdo invaluable para mí y para todos nosotros.',
          'Has vivido muchas cosas, muchos procesos, y en cada etapa has demostrado una fuerza y una bondad que me llenan de admiración. Me enorgullece ver la persona que eres: alguien con un corazón enorme, con sueños grandes y con una luz propia que ilumina a quienes te rodeamos.',
          'Te quiero con todo mi corazón, y deseo que nunca dudes de lo valiosa que eres. Confía en ti, persigue lo que te haga feliz. Aquí estaremos para cuando nos necesites, en todo y para todo.',
          'Con todo mi amor y mi orgullo.',
        ].join('\n\n') },
        // Tía Karol guarda varios mensajes en una cajita: la carta muestra
        // primero los títulos y luego el mensaje elegido.
        { id: 'karol', nombre: 'Tía Karol', x: 28, y: 142, mensaje: {
          saludo: '¡Hola, mi Natis!',
          cartas: [
            { titulo: '💛 Eres mi mayor alegría', texto: 'Mi Natis, eres uno de los regalos más lindos que Dios me ha dado, y no me canso de agradecerle por ti. Te amo con todo mi corazón, y ese amor no cambia con nada: ni con tus aciertos, ni con tus tropiezos, ni con la distancia. Pase lo que pase, aquí me tienes. Siempre.\n\nTe amo, Natis. — Tía Karol 💛' },
            { titulo: '👑 Única, valiosa y con grandes planes', texto: 'Mi Natis, no eres un error ni una más: eres única, valiosa y obra maravillosa de Dios. Camina con la frente en alto, princesa. Dios tiene grandes planes para ti, y en cada uno de ellos cuentas conmigo.\n\nTe amo, Natis. — Tía Karol 💛' },
            { titulo: '🫂 Día difícil', texto: 'Mi Natis, si hoy el corazón está arrugado, quiero que sientas mi abrazo, aunque estemos lejos. Llora si lo necesitas, pero no olvides que Dios te sostiene y que yo te quiero muchísimo. Esto también va a pasar, y mientras tanto no estás sola: cuentas conmigo.\n\nTe amo, Natis. — Tía Karol 💛' },
            { titulo: '🧭 Un consejo', texto: 'Mi Natis, cuando no sepas qué hacer, respira y ve despacio, un paso a la vez. Confía en Dios de todo corazón, pídele dirección y deja que Él te muestre el camino. Y llámame, que juntas lo pensamos. Cuentas conmigo, siempre.\n\nTe amo, Natis. — Tía Karol 💛' },
            { titulo: '🌅 Hoy es tu día para brillar', texto: 'Buenos días, mi Natis hermosa. Hoy es un día nuevo y Dios te lo regala entero para que brilles. Yo me levanté pensando en ti y pidiéndole que te cuide, te guíe y te llene de alegría. Ve por este día con la frente en alto, y recuerda que conmigo cuentas siempre.\n\nTe amo, Natis. — Tía Karol 💛' },
            { titulo: '🌙 Descansa, que aquí estoy contigo', texto: 'Mi Natis, ya hiciste suficiente por hoy. Suelta lo que pesó y descansa tranquila, que Dios cuida tus sueños. Te mando un abrazo grande y una oración para que duermas bien. Te quiero mucho, y mañana, igual que hoy, cuentas conmigo.\n\nTe amo, Natis. — Tía Karol 💛' },
          ],
        } },
        { id: 'santiago', nombre: 'Santiago', x: 56, y: 147, mensaje: 'Hermanita, te amo mucho. Te quiero demasiado. ¿Cuándo vienes a Pasto? Me traes un regalito.' },
        { id: 'martina', nombre: 'Martina', x: 124, y: 141, mensaje: 'Hermanita NATI, te quiero muchísimo, y habla un poquito más.' },
        { id: 'abby', nombre: 'Abby', x: 150, y: 143, mensaje: '¡Guau, guau! ¡Guau! 🐾' },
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
        { id: 'sebastian', nombre: 'Sebastián', x: 36, y: 124, mensaje: [
          'Hola mi amor. Te amo mucho, mi amorcito.',
          'Sé lo duro que es lo que pasas ahora, pero o em gi, tú eres dura, aunque te quejes, aunque llores, y es lo que amo mucho de ti.',
          'Eres un mundo entero para mí: siempre me cuidas, siempre me das mucho cariño, atención y amor, y es lo que yo quiero darte a ti.',
          'Siempre te extraño, y muchisisisisisisímo ahora mismo que lees esto.',
          'TE AMO MI AMOR, ME HACES FELIZ.',
        ].join('\n\n') },
        { id: 'mamaNovio', nombre: 'Olena', x: 56, y: 124, mensaje: [
          'Hola, mi querida niña. Primero que todo, ¡feliz Navidad!',
          'Natalia, yo te quiero mucho y quiero que sepas que siempre te puedes apoyar en mí.',
          'Espero que te estés recuperando bien, y te espero aquí de vuelta para cuidarte.',
        ].join('\n\n') },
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
