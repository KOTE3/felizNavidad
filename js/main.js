// Punto de entrada: configuración del lienzo, ciclo de juego, entrada táctil
// e interfaz (portada y diálogos).

import { ANCHO, ALTO, PLAZA, CASAS, MENSAJE_PENDIENTE } from './datos.js';
import { crearProtagonista } from './sprites.js';
import { crearSpritesFamilia } from './familia.js';
import { crearEscenaInterior } from './interior.js';
import { crearAlbum } from './album.js';
import { crearMusica } from './musica.js';
import { crearFuegos } from './fuegos.js';
import {
  crearFondo, crearNevada, dibujarEstrellas, dibujarCasa, dibujarPino,
  dibujarFarol, dibujarArbol, dibujarLucesCamino, dibujarLucesTecho, dibujarLucesArbol,
  altoTecho, PINOS, FAROLES,
} from './pueblo.js';
import { crearRompecabezasLuces } from './rompecabezas/luces.js';
import { crearRompecabezasHielo } from './rompecabezas/hielo.js';
import { crearRompecabezasRegalos } from './rompecabezas/regalos.js';

const VELOCIDAD = 40; // píxeles lógicos por segundo
const CLAVE_PROGRESO = 'navidad-casas-visitadas';
const CLAVE_RESUELTOS = 'navidad-caminos-resueltos';
const CLAVE_LEIDOS = 'navidad-mensajes-leidos';
const CLAVE_FINAL = 'navidad-final-visto';
// Pausa entre el primer cohete y la aparición del mensaje final.
const ESPERA_MENSAJE_FINAL_MS = 2800;
// Opacidad máxima del velo oscuro de la celebración y segundos que tarda en
// alcanzarla.
const OSCURIDAD_CELEBRACION = 0.55;
const DURACION_OSCURECER = 1.8;
const DURACION_FUNDIDO = 0.45; // segundos del fundido al entrar a una casa
const ARBOL = { x: 90, y: 296 };

// --- Lienzos -----------------------------------------------------------------

const lienzo = document.getElementById('lienzo');
const g = lienzo.getContext('2d');
const contenedor = document.getElementById('juego');

// La escena se compone a resolución lógica y luego se amplía sin suavizado.
const bajo = document.createElement('canvas');
bajo.width = ANCHO;
bajo.height = ALTO;
const p = bajo.getContext('2d');

function ajustarTamano() {
  const ratio = Math.min(window.innerWidth / ANCHO, window.innerHeight / ALTO);
  const anchoCss = Math.floor(ANCHO * ratio);
  const altoCss = Math.floor(ALTO * ratio);
  contenedor.style.width = `${anchoCss}px`;
  contenedor.style.height = `${altoCss}px`;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  lienzo.width = Math.round(anchoCss * dpr);
  lienzo.height = Math.round(altoCss * dpr);
}

window.addEventListener('resize', ajustarTamano);
ajustarTamano();

const fondo = crearFondo();
const nevada = crearNevada(70);
const sprites = crearProtagonista();
const spritesFamilia = crearSpritesFamilia();
const musica = crearMusica();
const fuegos = crearFuegos(CASAS);

// --- Progreso ----------------------------------------------------------------

// El almacenamiento local puede no existir (modo privado, iframes con
// restricciones); en ese caso el juego sigue funcionando sin guardar.
function leerConjunto(clave) {
  try {
    return new Set(JSON.parse(localStorage.getItem(clave)) || []);
  } catch {
    return new Set();
  }
}

function guardarConjunto(clave, conjunto) {
  try {
    localStorage.setItem(clave, JSON.stringify([...conjunto]));
  } catch {
    /* sin almacenamiento disponible */
  }
}

function guardarProgreso() {
  guardarConjunto(CLAVE_PROGRESO, visitadas);
  guardarConjunto(CLAVE_RESUELTOS, resueltos);
  guardarConjunto(CLAVE_LEIDOS, leidos);
}

// Reinicio para pruebas: abrir el juego con ?reiniciar en la dirección borra
// el progreso guardado antes de leerlo, y luego quita el parámetro para que
// recargar la página no vuelva a borrarlo. No tiene ningún control visible.
const parametros = new URLSearchParams(location.search);
if (parametros.has('reiniciar')) {
  try {
    [CLAVE_PROGRESO, CLAVE_RESUELTOS, CLAVE_LEIDOS, CLAVE_FINAL].forEach((clave) => localStorage.removeItem(clave));
  } catch {
    /* sin almacenamiento disponible */
  }
  parametros.delete('reiniciar');
  const busqueda = parametros.toString();
  history.replaceState(null, '', location.pathname + (busqueda ? `?${busqueda}` : '') + location.hash);
}

const visitadas = leerConjunto(CLAVE_PROGRESO);
const resueltos = leerConjunto(CLAVE_RESUELTOS);
// Mensajes ya abiertos, con clave 'casa:persona'.
const leidos = leerConjunto(CLAVE_LEIDOS);

// Instante en que se encendió la guirnalda de cada camino. Los caminos
// resueltos en sesiones anteriores se muestran encendidos desde el inicio.
const encendidoDesde = new Map([...resueltos].map((id) => [id, -Infinity]));

// Reloj global en segundos, compartido por la animación y los eventos.
let tiempo = 0;

// --- Escenas ---------------------------------------------------------------------

// 'pueblo', 'rompecabezas' o 'interior'. La escena activa se guarda aparte
// para poder volver al pueblo sin perder el estado del personaje.
let escena = 'pueblo';
let rompecabezas = null;
let casaRompecabezas = null;
let interior = null;
let inicioFundido = -Infinity;

// --- Personaje -----------------------------------------------------------------

const pj = {
  x: PLAZA.x,
  y: PLAZA.y,
  dir: 'abajo',
  ruta: [],
  destino: null, // objeto casa o 'plaza'
  en: null, // id de la casa donde está, o null si está en la plaza
  reloj: 0,
  cuadro: 0,
};

function casaPorId(id) {
  return CASAS.find((c) => c.id === id);
}

// Ruta desde la ubicación actual hasta la plaza (sin incluir el punto actual).
function rutaHaciaPlaza() {
  if (!pj.en) return [];
  return casaPorId(pj.en).camino.slice(0, -1).reverse();
}

function irA(casa) {
  if (pj.ruta.length) return;
  if (casa.rompecabezas && !resueltos.has(casa.id)) {
    abrirRompecabezas(casa);
    return;
  }
  if (pj.en === casa.id) {
    entrarACasa(casa);
    return;
  }
  pj.ruta = [...rutaHaciaPlaza(), ...casa.camino.slice(1)];
  pj.destino = casa;
  pj.en = null;
}

function volverAPlaza() {
  if (pj.ruta.length || !pj.en) return;
  pj.ruta = rutaHaciaPlaza();
  pj.destino = 'plaza';
  pj.en = null;
}

function llegar() {
  if (pj.destino === 'plaza') {
    pj.dir = 'abajo';
  } else if (pj.destino) {
    const casa = pj.destino;
    pj.en = casa.id;
    pj.dir = 'arriba';
    visitadas.add(casa.id);
    guardarProgreso();
    entrarACasa(casa);
  }
  pj.destino = null;
}

function actualizarPersonaje(dt) {
  if (!pj.ruta.length) {
    pj.cuadro = 0;
    return;
  }
  const objetivo = pj.ruta[0];
  const dx = objetivo.x - pj.x;
  const dy = objetivo.y - pj.y;
  const distancia = Math.hypot(dx, dy);
  const paso = VELOCIDAD * dt;

  if (distancia > 0.01) {
    pj.dir = Math.abs(dx) > Math.abs(dy)
      ? (dx > 0 ? 'derecha' : 'izquierda')
      : (dy > 0 ? 'abajo' : 'arriba');
  }

  if (distancia <= paso) {
    pj.x = objetivo.x;
    pj.y = objetivo.y;
    pj.ruta.shift();
    if (!pj.ruta.length) llegar();
  } else {
    pj.x += (dx / distancia) * paso;
    pj.y += (dy / distancia) * paso;
  }

  pj.reloj += dt;
  if (pj.reloj > 0.16) {
    pj.reloj = 0;
    pj.cuadro ^= 1;
  }
}

function dibujarPersonaje() {
  const sprite = sprites[pj.dir][pj.cuadro];
  const x = Math.round(pj.x);
  const y = Math.round(pj.y);
  p.fillStyle = 'rgba(60,80,130,0.35)';
  p.fillRect(x - 4, y - 1, 8, 2);
  p.drawImage(sprite, x - (sprite.width >> 1), y - sprite.height);
}

// --- Dibujo ------------------------------------------------------------------

function dibujarEscena(t) {
  p.drawImage(fondo, 0, 0);
  dibujarEstrellas(p, t);
  CASAS.forEach((c) => {
    if (encendidoDesde.has(c.id)) dibujarLucesCamino(p, c, t, encendidoDesde.get(c.id));
  });

  // Todo lo que tiene base en el suelo se ordena por su coordenada y para
  // que lo que está más abajo en pantalla quede por delante.
  const objetos = [
    ...CASAS.map((c) => ({ y: c.y + c.h, dibujar: () => dibujarCasa(p, c, t) })),
    ...PINOS.map((o) => ({ y: o.y, dibujar: () => dibujarPino(p, o.x, o.y) })),
    ...FAROLES.map((o) => ({ y: o.y, dibujar: () => dibujarFarol(p, o.x, o.y, t) })),
    { y: ARBOL.y, dibujar: () => dibujarArbol(p, ARBOL.x, ARBOL.y, t) },
    { y: pj.y, dibujar: dibujarPersonaje },
  ];
  objetos.sort((a, b) => a.y - b.y).forEach((o) => o.dibujar());
  nevada.dibujar(p);

  // Durante la celebración el pueblo se oscurece de forma gradual y todas
  // las luces navideñas (caminos, techos y árbol) se vuelven a pintar encima
  // del velo, para que ellas y los fuegos artificiales conserven su brillo.
  if (inicioCelebracion !== null) {
    const avance = Math.min(1, (t - inicioCelebracion) / DURACION_OSCURECER);
    p.fillStyle = `rgba(6,8,22,${OSCURIDAD_CELEBRACION * avance})`;
    p.fillRect(0, 0, ANCHO, ALTO);
    CASAS.forEach((c) => {
      if (encendidoDesde.has(c.id)) dibujarLucesCamino(p, c, t, encendidoDesde.get(c.id), true);
      dibujarLucesTecho(p, c, t, true);
    });
    dibujarLucesArbol(p, ARBOL.x, ARBOL.y, t, true);
  }

  fuegos.dibujar(p);
}

// --- Ciclo principal ---------------------------------------------------------------

let anterior = performance.now();

function ciclo(ahora) {
  // Se limita el paso de tiempo para evitar saltos al volver de otra pestaña.
  const dt = Math.min((ahora - anterior) / 1000, 0.05);
  anterior = ahora;
  tiempo = ahora / 1000;

  if (escena === 'rompecabezas') {
    rompecabezas.actualizar(dt);
    // El rompecabezas puede cerrarse a sí mismo al resolverse.
    if (escena === 'rompecabezas') rompecabezas.dibujar(p);
  }
  if (escena === 'interior') {
    interior.actualizar(dt);
    interior.dibujar(p);
  }
  if (escena === 'pueblo') {
    actualizarPersonaje(dt);
    nevada.actualizar(dt);
    fuegos.actualizar(dt);
    dibujarEscena(tiempo);
  }

  const fundido = 1 - (tiempo - inicioFundido) / DURACION_FUNDIDO;
  if (fundido > 0) {
    p.fillStyle = `rgba(8,10,24,${fundido})`;
    p.fillRect(0, 0, ANCHO, ALTO);
  }

  g.imageSmoothingEnabled = false;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(bajo, 0, 0, lienzo.width, lienzo.height);

  requestAnimationFrame(ciclo);
}

requestAnimationFrame(ciclo);

// --- Entrada táctil ------------------------------------------------------------

function aCoordenadasLogicas(evento) {
  const r = lienzo.getBoundingClientRect();
  return {
    x: ((evento.clientX - r.left) / r.width) * ANCHO,
    y: ((evento.clientY - r.top) / r.height) * ALTO,
  };
}

// Zona táctil generosa: incluye techo, etiqueta y un margen alrededor, porque
// en el celular las casas ocupan poco espacio físico.
function casaEn(x, y) {
  return CASAS.find((c) => {
    const arriba = c.y - altoTecho(c) - 12;
    return x >= c.x - 8 && x <= c.x + c.w + 8 && y >= arriba && y <= c.y + c.h + 6;
  });
}

// Distancia mínima, en píxeles lógicos, para que un gesto cuente como
// deslizamiento y no como toque.
const UMBRAL_DESLIZ = 10;
let inicioGesto = null;
let toqueInterior = null;

// Margen, en píxeles de pantalla, alrededor del botón Salir dentro del cual
// un toque se considera dirigido al botón y no a la escena.
const MARGEN_SALIR = 28;

function cercaDeSalir(e) {
  const r = document.getElementById('int-salir').getBoundingClientRect();
  return e.clientX >= r.left - MARGEN_SALIR && e.clientX <= r.right + MARGEN_SALIR
    && e.clientY >= r.top - MARGEN_SALIR && e.clientY <= r.bottom + MARGEN_SALIR;
}

lienzo.addEventListener('pointerdown', (e) => {
  if (!portada.hidden || !dialogo.hidden || !carta.hidden || !cartaFinal.hidden || album.abierto()) return;
  const { x, y } = aCoordenadasLogicas(e);
  if (escena === 'interior') {
    // Los navegadores móviles corrigen los toques cercanos a un botón y le
    // envían el clic, aunque el lienzo reciba el mismo toque: un toque junto
    // a Salir abriría a la vez la carta de quien esté detrás. Se ignora.
    if (cercaDeSalir(e)) return;
    // La carta se abre al soltar: si se abriera aquí, el clic que el
    // navegador genera al levantar el dedo caería sobre el fondo de la
    // carta y la cerraría de inmediato.
    toqueInterior = { x, y, ultimoX: x };
    lienzo.setPointerCapture?.(e.pointerId);
    return;
  }
  if (escena === 'rompecabezas') {
    // Los rompecabezas se resuelven al soltar, cuando ya se sabe si el
    // gesto fue un toque o un deslizamiento.
    inicioGesto = { x, y };
    lienzo.setPointerCapture?.(e.pointerId);
    // Los rompecabezas de arrastre siguen el dedo desde el primer contacto.
    rompecabezas.presionar?.(x, y);
    return;
  }
  const casa = casaEn(x, y);
  if (casa) {
    irA(casa);
  } else if (Math.hypot(x - ARBOL.x, y - 266) < 42) {
    volverAPlaza();
  }
});

lienzo.addEventListener('pointerup', (e) => {
  if (escena === 'interior' && toqueInterior) {
    const { x, y } = aCoordenadasLogicas(e);
    const origen = toqueInterior;
    toqueInterior = null;
    if (Math.hypot(x - origen.x, y - origen.y) >= UMBRAL_DESLIZ) return;
    const persona = interior.tocar(origen.x, origen.y);
    if (persona && persona === interiorCasa.interior.album) abrirAlbum(interiorCasa);
    else if (persona) abrirCarta(interiorCasa, persona);
    return;
  }
  if (escena !== 'rompecabezas' || !inicioGesto) return;
  const { x, y } = aCoordenadasLogicas(e);
  const dx = x - inicioGesto.x;
  const dy = y - inicioGesto.y;
  const origen = inicioGesto;
  inicioGesto = null;
  if (rompecabezas.soltar) {
    rompecabezas.arrastrar(x, y);
    rompecabezas.soltar();
  } else if (rompecabezas.deslizar && Math.hypot(dx, dy) >= UMBRAL_DESLIZ) {
    if (Math.abs(dx) > Math.abs(dy)) rompecabezas.deslizar(dx > 0 ? 'derecha' : 'izquierda');
    else rompecabezas.deslizar(dy > 0 ? 'abajo' : 'arriba');
  } else {
    rompecabezas.tocar(origen.x, origen.y);
  }
});

lienzo.addEventListener('pointermove', (e) => {
  // En salas anchas el arrastre horizontal desplaza la cámara; si el gesto
  // supera el umbral, al soltar no se interpreta como toque.
  if (escena === 'interior' && toqueInterior) {
    const { x } = aCoordenadasLogicas(e);
    interior.desplazar(x - toqueInterior.ultimoX);
    toqueInterior.ultimoX = x;
    return;
  }
  if (escena !== 'rompecabezas' || !inicioGesto || !rompecabezas.arrastrar) return;
  const { x, y } = aCoordenadasLogicas(e);
  rompecabezas.arrastrar(x, y);
});

lienzo.addEventListener('pointercancel', () => {
  inicioGesto = null;
  toqueInterior = null;
  rompecabezas?.soltar?.();
});

// --- Interfaz ----------------------------------------------------------------

const portada = document.getElementById('portada');
const dialogo = document.getElementById('dialogo');
const dlgTitulo = document.getElementById('dlg-titulo');
const dlgMiembros = document.getElementById('dlg-miembros');
const panelRq = document.getElementById('panel-rq');
const rqNivel = document.getElementById('rq-nivel');
const rqTitulo = document.getElementById('rq-titulo');
const rqAyuda = document.getElementById('rq-ayuda');
const rqReiniciar = document.getElementById('rq-reiniciar');
const dlgNota = document.getElementById('dlg-nota');

const FABRICAS_ROMPECABEZAS = {
  luces: crearRompecabezasLuces,
  hielo: crearRompecabezasHielo,
  regalos: crearRompecabezasRegalos,
};

function abrirRompecabezas(casa) {
  casaRompecabezas = casa;
  rompecabezas = FABRICAS_ROMPECABEZAS[casa.rompecabezas.tipo]({
    niveles: casa.rompecabezas.niveles,
    colorTecho: casa.techo,
    sprites,
    alCambiarNivel: (actual, total) => {
      rqNivel.textContent = `Nivel ${actual} de ${total}`;
    },
    alResolver: () => {
      resueltos.add(casa.id);
      encendidoDesde.set(casa.id, tiempo);
      guardarProgreso();
      cerrarRompecabezas();
      irA(casa);
    },
  });
  rqTitulo.textContent = rompecabezas.titulo;
  rqAyuda.textContent = rompecabezas.ayuda;
  rqReiniciar.hidden = !rompecabezas.reiniciar;
  rompecabezas.iniciar();
  escena = 'rompecabezas';
  document.body.classList.add('en-rompecabezas');
  panelRq.hidden = false;
}

function cerrarRompecabezas() {
  escena = 'pueblo';
  document.body.classList.remove('en-rompecabezas');
  rompecabezas = null;
  casaRompecabezas = null;
  panelRq.hidden = true;
}

// --- Interior de las casas ----------------------------------------------------

const panelInt = document.getElementById('panel-int');
const carta = document.getElementById('carta');
const cartaNombre = document.getElementById('carta-nombre');
const cartaTexto = document.getElementById('carta-texto');
// El interior no muestra título ni instrucciones; el recuadro superior solo
// aparece para el aviso del álbum.
const intAviso = document.getElementById('int-aviso');
const intAyuda = document.getElementById('int-ayuda');
let interiorCasa = null;

// Las casas que aún no tienen interior siguen mostrando el diálogo simple.
function entrarACasa(casa) {
  if (!casa.interior) {
    abrirDialogo(casa);
    return;
  }
  interiorCasa = casa;
  interior = crearEscenaInterior({ casa, spritesFamilia, protagonista: sprites, leidos });
  escena = 'interior';
  inicioFundido = tiempo;
  intAviso.hidden = true;
  avisoAlbumDado = false;
  musica.ambiente('interior');
  document.body.classList.add('en-interior');
  panelInt.hidden = false;
}

function salirDeCasa() {
  escena = 'pueblo';
  inicioFundido = tiempo;
  interior = null;
  interiorCasa = null;
  musica.ambiente('afuera');
  document.body.classList.remove('en-interior');
  panelInt.hidden = true;
  // La celebración empieza al salir de la última casa, sea cual sea el orden.
  if (visitadas.size === CASAS.length && !finalVisto) celebrar();
}

// --- Celebración final ----------------------------------------------------------

const cartaFinal = document.getElementById('final');
let finalVisto = leerBandera(CLAVE_FINAL);
let temporizadorFinal = null;
// Instante en que empezó la celebración (reloj global), o null si no hay.
let inicioCelebracion = null;

function leerBandera(clave) {
  try {
    return localStorage.getItem(clave) === '1';
  } catch {
    return false;
  }
}

function guardarBandera(clave, valor) {
  try {
    if (valor) localStorage.setItem(clave, '1');
    else localStorage.removeItem(clave);
  } catch {
    /* sin almacenamiento disponible */
  }
}

function celebrar() {
  finalVisto = true;
  guardarBandera(CLAVE_FINAL, true);
  inicioCelebracion = tiempo;
  document.body.classList.add('en-celebracion');
  fuegos.iniciar();
  temporizadorFinal = setTimeout(() => {
    cartaFinal.hidden = false;
    document.getElementById('final-cerrar').focus();
  }, ESPERA_MENSAJE_FINAL_MS);
}

function cerrarFinal() {
  cartaFinal.hidden = true;
}

document.getElementById('final-cerrar').addEventListener('click', cerrarFinal);

// Si la celebración ya ocurrió en una visita anterior, los fuegos siguen
// encendidos sobre el pueblo, sin repetir el mensaje.
if (finalVisto && visitadas.size === CASAS.length) {
  inicioCelebracion = -Infinity;
  document.body.classList.add('en-celebracion');
  fuegos.iniciar();
}

function abrirCarta(casa, persona) {
  interior.saltar(persona.id);
  leidos.add(`${casa.id}:${persona.id}`);
  guardarProgreso();
  cartaNombre.textContent = persona.nombre;
  if (persona.mensaje?.cartas) mostrarCajita(persona.mensaje);
  else cartaTexto.textContent = persona.mensaje || MENSAJE_PENDIENTE;
  carta.hidden = false;
  cartaAbiertaEn = performance.now();
  // El foco va al botón Cerrar sin desplazar la tarjeta: los mensajes largos
  // deben empezar a leerse desde arriba.
  document.getElementById('carta-cerrar').focus({ preventScroll: true });
  carta.querySelector('.tarjeta').scrollTop = 0;
}

// Mensajes múltiples: primero el saludo y la lista de títulos; al elegir
// uno se muestra su texto con un botón para volver a la lista.
function mostrarCajita(cajita) {
  const saludo = document.createElement('p');
  saludo.textContent = cajita.saludo;
  const lista = document.createElement('div');
  lista.className = 'cajita';
  cajita.cartas.forEach((c) => {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.textContent = c.titulo;
    boton.addEventListener('click', () => mostrarCartaDeCajita(cajita, c));
    lista.append(boton);
  });
  cartaTexto.replaceChildren(saludo, lista);
  cartaTexto.parentElement.scrollTop = 0;
}

function mostrarCartaDeCajita(cajita, c) {
  const titulo = document.createElement('h3');
  titulo.textContent = c.titulo;
  const texto = document.createElement('p');
  texto.textContent = c.texto;
  const volver = document.createElement('button');
  volver.type = 'button';
  volver.className = 'cajita-volver';
  volver.textContent = '← Ver los otros mensajes';
  volver.addEventListener('click', () => mostrarCajita(cajita));
  cartaTexto.replaceChildren(titulo, texto, volver);
  cartaTexto.parentElement.scrollTop = 0;
}

function cerrarCarta() {
  carta.hidden = true;
}

// Los navegadores móviles entregan el clic del mismo toque que abrió la carta
// al elemento que quedó bajo el dedo: el fondo, el botón Cerrar (en cartas
// cortas cae justo sobre los familiares del centro) o un título de la cajita.
// Durante ese instante se descarta cualquier clic dentro de la carta.
const PROTECCION_CIERRE_MS = 350;
let cartaAbiertaEn = 0;

carta.addEventListener('click', (e) => {
  if (performance.now() - cartaAbiertaEn < PROTECCION_CIERRE_MS) {
    e.stopPropagation();
    e.preventDefault();
  }
}, true);

// --- Álbum del papá ---------------------------------------------------------------

const album = crearAlbum();
let avisoAlbumDado = false;

function abrirAlbum(casa) {
  album.abrir(casa.interior.album, {
    // El álbum cuenta como visto cuando se abre el sobre con el mensaje.
    alAbrirSobre: () => {
      leidos.add(`${casa.id}:${casa.interior.album.id}`);
      guardarProgreso();
    },
  });
}

// Si se intenta salir de la casa sin haber abierto el álbum, la primera vez
// la cámara lo busca y se avisa con suavidad; el segundo intento sale.
function intentarSalir() {
  // Si el mismo toque alcanzó a abrir una carta, se cierra: la intención
  // era el botón.
  if (!carta.hidden && performance.now() - cartaAbiertaEn < PROTECCION_CIERRE_MS * 2) cerrarCarta();
  const albumCasa = interiorCasa?.interior.album;
  if (albumCasa && !avisoAlbumDado && !leidos.has(`${interiorCasa.id}:${albumCasa.id}`)) {
    avisoAlbumDado = true;
    interior.enfocarAlbum();
    intAyuda.textContent = 'Antes de irte… hay un álbum esperándote ✨';
    intAviso.hidden = false;
    return;
  }
  salirDeCasa();
}

document.getElementById('int-salir').addEventListener('click', intentarSalir);
document.getElementById('carta-cerrar').addEventListener('click', cerrarCarta);
carta.addEventListener('click', (e) => {
  if (e.target === carta) cerrarCarta();
});

document.getElementById('rq-pista').addEventListener('click', () => rompecabezas?.pista());
document.getElementById('rq-salir').addEventListener('click', cerrarRompecabezas);
rqReiniciar.addEventListener('click', () => rompecabezas?.reiniciar?.());

function abrirDialogo(casa) {
  dlgTitulo.textContent = casa.titulo;
  dlgMiembros.replaceChildren(
    ...casa.miembros.map((nombre) => {
      const li = document.createElement('li');
      li.textContent = nombre;
      return li;
    }),
  );
  dlgNota.hidden = Boolean(casa.rompecabezas);
  dialogo.hidden = false;
  document.getElementById('dlg-volver').focus();
}

function cerrarDialogo() {
  dialogo.hidden = true;
}

document.getElementById('empezar').addEventListener('click', () => {
  portada.hidden = true;
  musica.iniciar();
});

document.getElementById('dlg-volver').addEventListener('click', () => {
  cerrarDialogo();
  volverAPlaza();
});

document.getElementById('dlg-quedarse').addEventListener('click', cerrarDialogo);

document.addEventListener('keydown', (e) => {
  if (escena === 'interior' && carta.hidden && !album.abierto() && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    interior.desplazar(e.key === 'ArrowLeft' ? 30 : -30);
    return;
  }
  if (e.key !== 'Escape') return;
  if (album.abierto()) {
    album.cerrar();
    return;
  }
  if (!cartaFinal.hidden) cerrarFinal();
  else if (!carta.hidden) cerrarCarta();
  else if (!dialogo.hidden) cerrarDialogo();
});

