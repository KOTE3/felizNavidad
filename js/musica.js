// Música de fondo: una lista de canciones que se reproduce en orden y vuelve
// a empezar al terminar. El volumen cambia con suavidad según el ambiente
// (afuera, en el pueblo y en los rompecabezas, suena más fuerte; dentro de
// una casa baja para acompañar la lectura de los mensajes).
//
// El volumen se controla con un nodo de ganancia de Web Audio y no con
// HTMLMediaElement.volume, porque Safari en iOS ignora esa propiedad.

const LISTA = [
  'musica/miBurritoSabanero.m4a',
  'musica/losPecesEnElRio.m4a',
  'musica/antonTiruriruriru.m4a',
  'musica/campanaSobreCampana.m4a',
];

const VOLUMENES = {
  afuera: 0.8,
  interior: 0.25,
};

// Constante de tiempo (s) de la transición exponencial entre volúmenes.
const SUAVIDAD = 0.35;

export function crearMusica() {
  const audio = new Audio();
  audio.preload = 'auto';

  let indice = 0;
  let iniciada = false;
  let objetivo = VOLUMENES.afuera;
  let fallosSeguidos = 0;
  let contexto = null;
  let ganancia = null;

  function cargar(i) {
    indice = (i + LISTA.length) % LISTA.length;
    audio.src = LISTA[indice];
  }

  function reproducir() {
    // Los navegadores rechazan la reproducción si no viene de un gesto del
    // usuario; el error se ignora porque el juego funciona sin música.
    contexto?.resume().catch(() => {});
    audio.play().catch(() => {});
  }

  function aplicarVolumen(valor, suave) {
    if (ganancia) {
      const ahora = contexto.currentTime;
      ganancia.gain.cancelScheduledValues(ahora);
      if (suave) ganancia.gain.setTargetAtTime(valor, ahora, SUAVIDAD);
      else ganancia.gain.setValueAtTime(valor, ahora);
    } else {
      audio.volume = valor;
    }
  }

  // Se crea dentro del gesto del usuario para que el navegador lo active.
  function prepararContexto() {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return;
    try {
      // En Safari 17+ esto evita que el interruptor de silencio del iPhone
      // apague la música, igual que ocurre con un reproductor normal.
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      contexto = new Contexto();
      ganancia = contexto.createGain();
      contexto.createMediaElementSource(audio).connect(ganancia).connect(contexto.destination);
    } catch {
      contexto = null;
      ganancia = null;
    }
  }

  audio.addEventListener('ended', () => {
    cargar(indice + 1);
    reproducir();
  });

  audio.addEventListener('playing', () => {
    fallosSeguidos = 0;
  });

  // Si un archivo falta o no se puede decodificar se pasa al siguiente; si
  // fallan todos, la música se desactiva sin afectar el juego.
  audio.addEventListener('error', () => {
    fallosSeguidos += 1;
    if (fallosSeguidos >= LISTA.length) return;
    cargar(indice + 1);
    reproducir();
  });

  // Al salir de la pestaña o bloquear el celular la música se pausa, y se
  // reanuda al volver.
  document.addEventListener('visibilitychange', () => {
    if (!iniciada) return;
    if (document.hidden) audio.pause();
    else reproducir();
  });

  return {
    // Debe llamarse desde un gesto del usuario (botón «Empezar»).
    iniciar() {
      if (iniciada) return;
      iniciada = true;
      prepararContexto();
      // Entrada en fundido desde silencio.
      aplicarVolumen(0, false);
      cargar(0);
      reproducir();
      aplicarVolumen(objetivo, true);
    },

    ambiente(nombre) {
      objetivo = VOLUMENES[nombre] ?? VOLUMENES.afuera;
      if (iniciada) aplicarVolumen(objetivo, true);
    },

    // Estado expuesto para diagnóstico.
    get estado() {
      return {
        cancion: LISTA[indice],
        sonando: !audio.paused,
        volumen: ganancia ? ganancia.gain.value : audio.volume,
      };
    },
  };
}
