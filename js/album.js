// Álbum de fotos a pantalla completa: portada, fotos que pasan solas (un
// toque adelanta la siguiente) y, al final, un sobre sellado que al tocarlo
// se abre y muestra el mensaje. La escena se pinta en HTML para mostrar las
// fotos a resolución real, no reducidas al pixel art del juego.

const DURACION_PORTADA_MS = 3500;
const DURACION_FOTO_MS = 4500;
const APERTURA_SOBRE_MS = 900;
// El sobre ignora toques recién aparecido: quien venía tocando para pasar
// fotos no debe abrirlo sin haberlo visto cerrado.
const ESPERA_SOBRE_MS = 1200;

export function crearAlbum() {
  const raiz = document.getElementById('album');
  const portada = document.getElementById('album-portada');
  const tapa = document.getElementById('album-portada-img');
  const marco = document.getElementById('album-foto');
  const img = document.getElementById('album-img');
  const pie = document.getElementById('album-pie');
  const puntos = document.getElementById('album-puntos');
  const sobre = document.getElementById('album-sobre');
  const carta = document.getElementById('album-carta');
  const cartaTitulo = document.getElementById('album-titulo');
  const cartaTexto = document.getElementById('album-mensaje');
  let datos = null;
  let paso = 0;
  let temporizador = 0;
  let alAbrirSobre = null;
  let alCerrar = null;
  let abiertoEn = 0;
  let sobreListoEn = 0;

  // Pasos: -1 portada, 0..n-1 fotos, n sobre cerrado, n+1 carta abierta.
  function irA(nuevo) {
    clearTimeout(temporizador);
    paso = nuevo;
    const n = datos.fotos.length;
    portada.hidden = paso !== -1;
    marco.hidden = !(paso >= 0 && paso < n);
    sobre.hidden = paso !== n;
    carta.hidden = paso !== n + 1;
    puntos.hidden = !(paso >= 0 && paso < n);

    if (paso === -1) {
      temporizador = setTimeout(() => irA(0), DURACION_PORTADA_MS);
    } else if (paso < n) {
      const foto = datos.fotos[paso];
      // Se reinicia la animación de entrada en cada foto.
      marco.classList.remove('entra');
      void marco.offsetWidth;
      marco.classList.add('entra');
      marco.style.setProperty('--giro', `${paso % 2 ? 2 : -2}deg`);
      img.src = foto.src;
      pie.textContent = foto.pie ?? '';
      pie.hidden = !foto.pie;
      [...puntos.children].forEach((p, i) => p.classList.toggle('activo', i === paso));
      // Se precarga la siguiente para que el cambio no muestre un hueco.
      if (paso + 1 < n) new Image().src = datos.fotos[paso + 1].src;
      temporizador = setTimeout(() => irA(paso + 1), DURACION_FOTO_MS);
    } else if (paso === n) {
      sobre.classList.remove('abierto');
      sobreListoEn = performance.now() + ESPERA_SOBRE_MS;
      sobre.focus({ preventScroll: true });
    }
  }

  function abrirSobre() {
    if (paso !== datos.fotos.length || sobre.classList.contains('abierto')) return;
    if (performance.now() < sobreListoEn) return;
    sobre.classList.add('abierto');
    alAbrirSobre?.();
    temporizador = setTimeout(() => {
      irA(paso + 1);
      carta.scrollTop = 0;
      document.getElementById('album-fin').focus({ preventScroll: true });
    }, APERTURA_SOBRE_MS);
  }

  function cerrar() {
    clearTimeout(temporizador);
    raiz.hidden = true;
    img.removeAttribute('src');
    alCerrar?.();
  }

  // El clic que el navegador móvil genera al levantar el dedo que abrió el
  // álbum no debe saltarse la portada.
  raiz.addEventListener('click', (e) => {
    if (performance.now() - abiertoEn < 350) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);

  // Un toque sobre la portada o una foto adelanta al siguiente paso.
  raiz.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    if (paso >= -1 && paso < datos.fotos.length) irA(paso + 1);
  });
  sobre.addEventListener('click', abrirSobre);
  document.getElementById('album-fin').addEventListener('click', cerrar);
  document.getElementById('album-cerrar').addEventListener('click', cerrar);

  return {
    abierto: () => !raiz.hidden,
    cerrar,

    abrir(album, { alAbrirSobre: abrirCb, alCerrar: cerrarCb } = {}) {
      datos = {
        ...album,
        fotos: album.fotos.map((f) => (typeof f === 'string' ? { src: f } : f)),
      };
      alAbrirSobre = abrirCb;
      alCerrar = cerrarCb;
      // Con imagen de portada, la tapa es esa foto y la dedicatoria va debajo.
      portada.classList.toggle('con-tapa', Boolean(datos.portada));
      tapa.hidden = !datos.portada;
      if (datos.portada) tapa.src = datos.portada;
      // Se precarga la primera foto mientras se muestra la portada.
      if (datos.fotos[0]) new Image().src = datos.fotos[0].src;
      cartaTitulo.textContent = datos.titulo;
      cartaTexto.textContent = datos.mensaje;
      puntos.replaceChildren(...datos.fotos.map(() => document.createElement('span')));
      raiz.hidden = false;
      abiertoEn = performance.now();
      irA(-1);
    },
  };
}
