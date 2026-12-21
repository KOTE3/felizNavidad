// Interiores navideños de las casas. Cada escena se pinta en un lienzo de
// 160 de alto (la mitad de la resolución del pueblo) y luego se amplía al
// doble: así los personajes se ven más grandes, como en un primer plano, y
// son fáciles de tocar en el celular. La pantalla muestra 90 de ancho; una
// sala más ancha se recorre desplazando la cámara.

// Ancho visible del interior.
export const ANCHO_INT = 90;
export const ALTO_INT = 160;
export const PISO = 96;

const LUCES = ['#ff5a5a', '#ffd23f', '#4fd17a', '#5ab0ff', '#ff8fd0'];

function brillo(q, x, y, radio, color, intensidad) {
  const grad = q.createRadialGradient(x, y, 0, x, y, radio);
  grad.addColorStop(0, `rgba(${color},${intensidad})`);
  grad.addColorStop(1, `rgba(${color},0)`);
  q.save();
  q.globalCompositeOperation = 'lighter';
  q.fillStyle = grad;
  q.fillRect(x - radio, y - radio, radio * 2, radio * 2);
  q.restore();
}

function ventana(q, x, y, w, h, t) {
  q.fillStyle = '#5b3a24';
  q.fillRect(x - 2, y - 2, w + 4, h + 4);
  q.fillStyle = '#1a2650';
  q.fillRect(x, y, w, h);
  q.fillStyle = '#dde6f3';
  q.fillRect(x, y + h - 4, w, 4);
  // Copos que caen al otro lado del vidrio.
  for (let i = 0; i < 10; i++) {
    const fx = x + ((i * 7 + Math.floor(t * (3 + (i % 3)))) % w);
    const fy = y + ((i * 11 + Math.floor(t * (5 + (i % 4)))) % (h - 4));
    q.fillStyle = '#ffffff';
    q.fillRect(fx, fy, 1, 1);
  }
  q.fillStyle = '#5b3a24';
  q.fillRect(x + Math.floor(w / 2), y, 1, h);
  q.fillRect(x, y + Math.floor(h / 2), w, 1);
  q.fillStyle = '#f4f8fd';
  q.fillRect(x - 3, y + h + 2, w + 6, 2);
}

function arbol(q, cx, base, alto, t) {
  q.fillStyle = '#6b4228';
  q.fillRect(cx - 2, base - 4, 4, 4);
  const pisos = 3;
  for (let k = 0; k < pisos; k++) {
    const altoPiso = Math.round(alto / pisos) + 3;
    const ancho = Math.round(alto * 0.75 * (1 - k * 0.22));
    const piso = base - 4 - k * Math.round(alto / pisos * 0.8);
    for (let i = 0; i < altoPiso; i++) {
      const w = Math.max(1, Math.round(ancho * (1 - i / altoPiso)));
      q.fillStyle = i === 0 ? '#174a2d' : i % 3 === 1 ? '#2f8a4f' : '#26744a';
      q.fillRect(Math.round(cx - w / 2), piso - i, w, 1);
    }
  }
  // Luces en zigzag por todo el árbol.
  const fase = Math.floor(t * 2);
  for (let i = 0; i < 16; i++) {
    const fy = base - 6 - Math.floor((i / 16) * (alto - 6));
    const mitad = Math.max(1, Math.round((alto * 0.3) * (1 - i / 18)));
    const fx = cx + ((i % 2 ? 1 : -1) * ((i * 5) % (mitad + 1)));
    const encendida = (i + fase) % 3 !== 0;
    q.fillStyle = encendida ? LUCES[i % LUCES.length] : '#2b3b30';
    q.fillRect(fx, fy, 1, 1);
  }
  const sy = base - alto - 2;
  q.fillStyle = '#ffe066';
  q.fillRect(cx - 1, sy - 1, 3, 3);
  q.fillRect(cx, sy - 2, 1, 5);
  q.fillRect(cx - 2, sy, 5, 1);
  brillo(q, cx, sy, 9, '255,220,120', 0.35 + 0.1 * Math.sin(t * 2.5));
  // Regalos al pie.
  [['#d6283a', '#ffd23f', -9, 5], ['#3a78d6', '#f4f1e6', 3, 6], ['#2e8b4a', '#d6283a', -3, 4]]
    .forEach(([caja, cinta, dx, h]) => {
      q.fillStyle = caja;
      q.fillRect(cx + dx, base - h + 2, 6, h);
      q.fillStyle = cinta;
      q.fillRect(cx + dx + 2, base - h + 2, 1, h);
    });
}

function guirnalda(q, x0, x1, y, t, caida = 3) {
  const fase = Math.floor(t * 2);
  for (let x = x0; x <= x1; x++) {
    const k = ((x - x0) % 12) / 12;
    const yy = y + Math.round(Math.sin(k * Math.PI) * caida);
    q.fillStyle = '#2e6b45';
    q.fillRect(x, yy, 1, 2);
    if ((x - x0) % 4 === 2) {
      const n = (x - x0) >> 2;
      q.fillStyle = (n + fase) % 3 ? LUCES[n % LUCES.length] : '#3a4a3e';
      q.fillRect(x, yy + 2, 1, 1);
    }
  }
}

// ---------------------------------------------------------------------------
// Casa de la familia de mamá: sala cálida con papel de colgadura rojo,
// chimenea encendida con medias, árbol junto a la ventana y mesa servida.
// ---------------------------------------------------------------------------

// Sala más ancha que la pantalla (la cámara se desplaza): chimenea y árbol a
// la izquierda, mesa servida al centro bajo el ventanal y regalos a la derecha.
function interiorMama(q, t, ancho) {
  const W = ancho;
  // Pared con rayas.
  q.fillStyle = '#9e2b35';
  q.fillRect(0, 0, W, PISO);
  q.fillStyle = '#b23a44';
  for (let x = 2; x < W; x += 6) q.fillRect(x, 0, 2, PISO);
  // Zócalo crema.
  q.fillStyle = '#f1dcc2';
  q.fillRect(0, PISO - 12, W, 12);
  q.fillStyle = '#d4b998';
  q.fillRect(0, PISO - 12, W, 1);
  q.fillRect(0, PISO - 1, W, 1);

  // Piso de madera.
  for (let y = PISO; y < ALTO_INT; y += 5) {
    q.fillStyle = (y / 5) % 2 ? '#8a5a3a' : '#94623f';
    q.fillRect(0, y, W, 5);
    q.fillStyle = '#6e452c';
    q.fillRect(0, y, W, 1);
    for (let x = ((y * 7) % 23); x < W; x += 23) q.fillRect(x, y, 1, 5);
  }
  // Alfombra navideña a lo largo de la sala.
  q.fillStyle = '#2e7a4a';
  q.fillRect(10, 110, W - 20, 36);
  q.fillStyle = '#c23b3b';
  q.fillRect(12, 112, W - 24, 32);
  q.fillStyle = '#f1dcc2';
  for (let x = 14; x < W - 16; x += 6) {
    q.fillRect(x, 114, 2, 1);
    q.fillRect(x + 3, 141, 2, 1);
  }
  // Corazones crema en el centro de la alfombra.
  for (let x = 22; x < W - 20; x += 20) {
    q.fillRect(x, 126, 2, 1);
    q.fillRect(x + 3, 126, 2, 1);
    q.fillRect(x, 127, 5, 1);
    q.fillRect(x + 1, 128, 3, 1);
    q.fillRect(x + 2, 129, 1, 1);
  }

  ventana(q, 4, 30, 14, 20, t);
  // Ventanal sobre la mesa.
  ventana(q, 98, 24, 30, 24, t);

  // Chimenea.
  const cx = 30;
  q.fillStyle = '#8f8a86';
  q.fillRect(cx, 50, 32, PISO - 50);
  q.fillStyle = '#a7a29d';
  for (let y = 52; y < PISO; y += 4) {
    for (let x = cx + ((y / 4) % 2) * 3; x < cx + 32; x += 6) q.fillRect(x, y, 5, 3);
  }
  q.fillStyle = '#5b3a24';
  q.fillRect(cx - 3, 47, 38, 4);
  q.fillStyle = '#1a1210';
  q.fillRect(cx + 7, 72, 18, PISO - 72);
  // Fuego animado.
  const parpadeo = Math.floor(t * 8);
  for (let i = 0; i < 14; i++) {
    const alto = 4 + ((i * 7 + parpadeo * 3) % 7);
    q.fillStyle = i % 3 === 0 ? '#ffd23f' : i % 3 === 1 ? '#ff8a2a' : '#e0402a';
    q.fillRect(cx + 9 + i, PISO - 2 - alto, 1, alto);
  }
  q.fillStyle = '#5b3a24';
  q.fillRect(cx + 9, PISO - 3, 14, 2);
  brillo(q, cx + 16, PISO - 8, 26, '255,150,60', 0.35 + 0.08 * Math.sin(t * 9));

  // Medias colgadas de la repisa, una por cada miembro de la casa.
  ['#d6283a', '#2e8b4a', '#f4f1e6', '#3a78d6', '#ef7fa2'].forEach((color, i) => {
    const x = cx + i * 7;
    q.fillStyle = '#f4f8fd';
    q.fillRect(x, 51, 4, 2);
    q.fillStyle = color;
    q.fillRect(x, 53, 4, 6);
    q.fillRect(x + 1, 58, 5, 3);
  });
  guirnalda(q, cx - 3, cx + 34, 45, t, 2);
  corona(q, cx + 16, 34);

  // Estrellas de papel colgando del techo, con un leve vaivén.
  [[70, 14], [142, 18], [160, 12], [84, 10]].forEach(([x, largo], i) => {
    const vaiven = Math.round(Math.sin(t * 1.5 + i) * 1);
    q.fillStyle = '#d4b998';
    q.fillRect(x, 0, 1, largo);
    q.fillStyle = i % 2 ? '#ffd23f' : '#f4f1e6';
    const y = largo + 2;
    q.fillRect(x - 2 + vaiven, y, 5, 1);
    q.fillRect(x + vaiven, y - 2, 1, 5);
    q.fillRect(x - 1 + vaiven, y - 1, 3, 3);
  });

  // Cuadro con un corazón a la derecha.
  q.fillStyle = '#d9a93a';
  q.fillRect(150, 34, 18, 16);
  q.fillStyle = '#f4ead8';
  q.fillRect(152, 36, 14, 12);
  q.fillStyle = '#e04a5f';
  q.fillRect(155, 39, 3, 2);
  q.fillRect(160, 39, 3, 2);
  q.fillRect(155, 41, 8, 2);
  q.fillRect(156, 43, 6, 1);
  q.fillRect(158, 44, 2, 1);

  // Pila de regalos en el rincón derecho.
  [
    [159, 88, 8, 8, '#ffd23f', '#d6283a'],
    [167, 84, 11, 12, '#3a78d6', '#ffd23f'],
    [168, 74, 9, 10, '#ef7fa2', '#f4f1e6'],
  ].forEach(([x, y, w, h, caja, cinta]) => {
    q.fillStyle = caja;
    q.fillRect(x, y, w, h);
    q.fillStyle = cinta;
    q.fillRect(x + (w >> 1) - 1, y, 2, h);
    q.fillRect(x, y + (h >> 1) - 1, w, 2);
    q.fillRect(x + (w >> 1) - 3, y - 2, 2, 2);
    q.fillRect(x + (w >> 1) + 1, y - 2, 2, 2);
  });

  arbol(q, 12, PISO + 2, 40, t);
  guirnalda(q, 0, W, 2, t, 4);
  mesaMama(q, t);
}

// Mesa larga servida contra la pared, bajo el ventanal: pavo al centro,
// tamales, ensalada, pan, frutas, jugo y velas. Queda detrás de la familia.
function mesaMama(q, t) {
  const x = 70;
  const y = 84;
  const w = 86;
  q.fillStyle = '#5b3a24';
  [x + 3, x + 28, x + w - 30, x + w - 5].forEach((px) => q.fillRect(px, y + 8, 2, PISO + 4 - (y + 8)));
  // Mantel blanco con borde verde y puntas doradas.
  q.fillStyle = '#f4f1e6';
  q.fillRect(x, y, w, 8);
  q.fillStyle = '#2e8b4a';
  q.fillRect(x, y + 7, w, 2);
  q.fillStyle = '#e0b54a';
  for (let i = x + 1; i < x + w; i += 5) q.fillRect(i, y + 9, 1, 1);

  // Tamales envueltos en hoja.
  q.fillStyle = '#e8e4dc';
  q.fillRect(x + 4, y + 2, 14, 3);
  q.fillStyle = '#5f8f3a';
  [[5, 0], [10, 0], [7, -2], [13, 0]].forEach(([dx, dy]) => q.fillRect(x + dx, y + dy, 4, 3));
  q.fillStyle = '#c9b06a';
  [[6, 1], [11, 1], [8, -1], [14, 1]].forEach(([dx, dy]) => q.fillRect(x + dx, y + dy, 2, 1));
  // Ensalada.
  q.fillStyle = '#f4f1e6';
  q.fillRect(x + 21, y + 1, 9, 4);
  q.fillStyle = '#4fae5a';
  q.fillRect(x + 22, y - 1, 7, 2);
  q.fillStyle = '#e0402a';
  q.fillRect(x + 23, y - 1, 1, 1);
  q.fillRect(x + 27, y, 1, 1);
  // Pavo dorado al centro, en bandeja.
  q.fillStyle = '#e8e4dc';
  q.fillRect(x + 33, y + 2, 20, 3);
  q.fillStyle = '#9a5424';
  q.fillRect(x + 36, y - 4, 14, 6);
  q.fillRect(x + 37, y - 5, 12, 1);
  q.fillStyle = '#c47a3a';
  q.fillRect(x + 38, y - 4, 7, 2);
  q.fillStyle = '#f4f1e6';
  q.fillRect(x + 34, y - 2, 2, 2);
  q.fillRect(x + 50, y - 2, 2, 2);
  q.fillStyle = '#4fae5a';
  q.fillRect(x + 35, y + 1, 2, 1);
  q.fillRect(x + 49, y + 1, 2, 1);
  // Pan en canasta.
  q.fillStyle = '#8a5a2e';
  q.fillRect(x + 56, y + 1, 9, 4);
  q.fillStyle = '#e0a85a';
  q.fillRect(x + 57, y - 1, 3, 2);
  q.fillRect(x + 61, y - 1, 3, 2);
  // Frutero.
  q.fillStyle = '#d8e6f0';
  q.fillRect(x + 67, y + 1, 8, 4);
  q.fillStyle = '#e0402a';
  q.fillRect(x + 68, y - 1, 2, 2);
  q.fillStyle = '#ffd23f';
  q.fillRect(x + 70, y - 2, 2, 2);
  q.fillStyle = '#7a3a8a';
  q.fillRect(x + 72, y - 1, 2, 2);
  // Jarra de jugo y vasos.
  q.fillStyle = '#d8e6f0';
  q.fillRect(x + 77, y - 5, 5, 8);
  q.fillStyle = '#ff9a2a';
  q.fillRect(x + 78, y - 2, 3, 4);

  // Velas.
  [x + 1, x + 31, x + w - 3].forEach((vx, i) => {
    q.fillStyle = '#d6283a';
    q.fillRect(vx, y - 5, 2, 6);
    q.fillStyle = Math.floor(t * 6 + i) % 2 ? '#ffd23f' : '#ff8a2a';
    q.fillRect(vx, y - 7, 2, 2);
    brillo(q, vx + 1, y - 6, 8, '255,200,110', 0.35);
  });
}

// ---------------------------------------------------------------------------
// Casa de la familia de papá: cabaña de madera con mesa servida (natilla,
// buñuelos y velas), ventanal con luna, pesebre y luces colgando del techo.
// ---------------------------------------------------------------------------

// Corona colgada en la pared, con moño rojo.
function corona(q, cx, cy) {
  q.fillStyle = '#2e8b4a';
  for (let a = 0; a < 16; a++) {
    const ang = (a / 16) * Math.PI * 2;
    q.fillRect(cx + Math.round(Math.cos(ang) * 6), cy + Math.round(Math.sin(ang) * 6), 2, 2);
  }
  q.fillStyle = '#ffd23f';
  q.fillRect(cx - 4, cy - 3, 1, 1);
  q.fillRect(cx + 5, cy + 2, 1, 1);
  q.fillStyle = '#d6283a';
  q.fillRect(cx - 1, cy + 6, 4, 3);
}

// Alfombra roja con borde verde y dorado, copos blancos y pinos alternados.
function alfombraNavidena(q, x, y, w, h) {
  q.fillStyle = '#1d5a36';
  q.fillRect(x, y, w, h);
  q.fillStyle = '#e0b54a';
  q.fillRect(x + 2, y + 2, w - 4, h - 4);
  q.fillStyle = '#a8252f';
  q.fillRect(x + 3, y + 3, w - 6, h - 6);
  // Franja interior de puntos dorados, como un ribete tejido.
  q.fillStyle = '#e0b54a';
  for (let i = x + 6; i < x + w - 6; i += 4) {
    q.fillRect(i, y + 5, 1, 1);
    q.fillRect(i, y + h - 6, 1, 1);
  }
  // Motivos en dos filas escalonadas.
  let n = 0;
  for (let fila = 0; fila < 2; fila++) {
    const my = y + 12 + fila * 14;
    for (let mx = x + 12 + fila * 8; mx < x + w - 10; mx += 16, n++) {
      if (n % 2) {
        q.fillStyle = '#f4f1e6';
        q.fillRect(mx - 2, my, 5, 1);
        q.fillRect(mx, my - 2, 1, 5);
        q.fillRect(mx - 1, my - 1, 1, 1);
        q.fillRect(mx + 1, my - 1, 1, 1);
        q.fillRect(mx - 1, my + 1, 1, 1);
        q.fillRect(mx + 1, my + 1, 1, 1);
      } else {
        q.fillStyle = '#2e8b4a';
        q.fillRect(mx, my - 3, 1, 1);
        q.fillRect(mx - 1, my - 2, 3, 2);
        q.fillRect(mx - 2, my, 5, 2);
        q.fillStyle = '#7a4a2a';
        q.fillRect(mx, my + 2, 1, 1);
        q.fillStyle = '#ffd23f';
        q.fillRect(mx, my - 4, 1, 1);
      }
    }
  }
}

// Esta sala es más ancha que la pantalla (la cámara se desplaza), porque en
// esta casa vive la familia más numerosa.
function interiorPapa(q, t, ancho) {
  const W = ancho;
  // Paredes de troncos.
  for (let y = 0; y < PISO; y += 6) {
    q.fillStyle = (y / 6) % 2 ? '#7a5236' : '#845a3c';
    q.fillRect(0, y, W, 6);
    q.fillStyle = '#5e3e28';
    q.fillRect(0, y + 5, W, 1);
  }
  // Piso de tablas y alfombra navideña a lo largo de la sala.
  q.fillStyle = '#5e3e28';
  q.fillRect(0, PISO, W, ALTO_INT - PISO);
  q.fillStyle = '#4c3220';
  for (let y = PISO; y < ALTO_INT; y += 6) q.fillRect(0, y, W, 1);
  alfombraNavidena(q, 6, 110, W - 12, 40);

  // Ventanal con luna en el centro.
  ventana(q, 70, 22, 30, 24, t);
  q.fillStyle = '#fff3cf';
  q.fillRect(91, 25, 4, 4);
  q.fillRect(90, 26, 6, 2);

  corona(q, 44, 34);
  corona(q, 124, 34);

  // Luces colgando del techo en tramos.
  guirnalda(q, 0, 56, 4, t, 5);
  guirnalda(q, 58, 112, 4, t, 5);
  guirnalda(q, 114, W, 4, t, 5);

  // Pesebre sobre una repisa a la derecha.
  const px = 146;
  q.fillStyle = '#5e3e28';
  q.fillRect(px, 58, 22, 3);
  q.fillStyle = '#a0703f';
  q.fillRect(px + 2, 48, 18, 10);
  for (let i = 0; i < 6; i++) {
    q.fillStyle = '#6b4a2f';
    q.fillRect(px + 1 + i, 47 - i, 20 - i * 2, 1);
  }
  q.fillStyle = '#3d2a1c';
  q.fillRect(px + 4, 50, 14, 8);
  q.fillStyle = '#e8d6a8';
  q.fillRect(px + 10, 55, 3, 2); // cuna
  q.fillStyle = '#6a8fd0';
  q.fillRect(px + 6, 52, 2, 5); // María
  q.fillStyle = '#9b6a3a';
  q.fillRect(px + 15, 52, 2, 5); // José
  q.fillStyle = '#ffe066';
  q.fillRect(px + 11, 41, 1, 1);
  brillo(q, px + 11, 41, 6, '255,220,120', 0.4);

  arbol(q, 14, PISO + 2, 46, t);

  // Chimenea de leña bajo el pesebre.
  const cx = 144;
  q.fillStyle = '#6b6662';
  q.fillRect(cx, 70, 22, PISO - 70);
  q.fillStyle = '#1a1210';
  q.fillRect(cx + 5, 80, 12, PISO - 80);
  const parpadeo = Math.floor(t * 8);
  for (let i = 0; i < 10; i++) {
    const alto = 3 + ((i * 5 + parpadeo * 3) % 5);
    q.fillStyle = i % 2 ? '#ffd23f' : '#ff8a2a';
    q.fillRect(cx + 6 + i, PISO - 2 - alto, 1, alto);
  }
  brillo(q, cx + 11, PISO - 6, 16, '255,150,60', 0.3);
}

// Mesa larga servida contra la pared, bajo el ventanal: alcanza para toda la
// familia, que se para delante de ella y se ve completa.
function mesaPapa(q, t) {
  const x = 40;
  const y = 84;
  const w = 90;
  q.fillStyle = '#5b3a24';
  [x + 3, x + 30, x + w - 32, x + w - 5].forEach((px) => q.fillRect(px, y + 8, 2, PISO + 4 - (y + 8)));
  q.fillStyle = '#f4f1e6';
  q.fillRect(x, y, w, 8);
  q.fillStyle = '#c23b3b';
  q.fillRect(x, y + 7, w, 2);
  for (let i = x; i < x + w; i += 4) q.fillRect(i, y + 9, 2, 1);
  // Camino de mesa verde a lo largo.
  q.fillStyle = '#2e8b4a';
  q.fillRect(x, y + 2, w, 2);

  // Natilla en cuadritos.
  q.fillStyle = '#e8e4dc';
  q.fillRect(x + 6, y + 1, 12, 4);
  q.fillStyle = '#8a5a2e';
  for (let i = 0; i < 4; i++) q.fillRect(x + 7 + i * 3, y + 1, 2, 3);
  // Buñuelos.
  q.fillStyle = '#e8e4dc';
  q.fillRect(x + 22, y + 1, 11, 4);
  q.fillStyle = '#d99a3a';
  [[23, 1], [26, 1], [29, 1], [24, 3], [27, 3]].forEach(([dx, dy]) => q.fillRect(x + dx, y + dy, 3, 2));
  // Pernil al centro, con su brillo.
  q.fillStyle = '#e8e4dc';
  q.fillRect(x + 37, y + 2, 16, 3);
  q.fillStyle = '#8a3e22';
  q.fillRect(x + 39, y - 3, 12, 6);
  q.fillRect(x + 40, y - 4, 10, 1);
  q.fillStyle = '#b5562e';
  q.fillRect(x + 41, y - 3, 6, 2);
  q.fillStyle = '#f4f1e6';
  q.fillRect(x + 50, y - 2, 3, 2);
  // Jarra de ponche y vasos.
  q.fillStyle = '#d8e6f0';
  q.fillRect(x + 59, y - 6, 6, 9);
  q.fillStyle = '#c2452e';
  q.fillRect(x + 60, y - 3, 4, 5);
  q.fillStyle = '#d8e6f0';
  q.fillRect(x + 65, y - 4, 1, 4);
  q.fillRect(x + 68, y - 1, 3, 4);
  q.fillRect(x + 72, y - 1, 3, 4);
  q.fillStyle = '#c2452e';
  q.fillRect(x + 68, y + 1, 3, 2);
  q.fillRect(x + 72, y + 1, 3, 2);
  // Galletas de jengibre.
  q.fillStyle = '#e8e4dc';
  q.fillRect(x + 77, y + 2, 9, 3);
  q.fillStyle = '#a8662e';
  q.fillRect(x + 78, y, 3, 3);
  q.fillRect(x + 82, y, 3, 3);

  // Velas en las puntas y en el centro.
  [x + 1, x + 34, x + w - 3].forEach((vx, i) => {
    q.fillStyle = '#f4f1e6';
    q.fillRect(vx, y - 5, 2, 6);
    q.fillStyle = Math.floor(t * 6 + i) % 2 ? '#ffd23f' : '#ff8a2a';
    q.fillRect(vx, y - 7, 2, 2);
    brillo(q, vx + 1, y - 6, 8, '255,200,110', 0.35);
  });
}

// ---------------------------------------------------------------------------
// Casa del novio: sala azul con estrellas, sofá rojo, cuadro con corazón,
// muérdago colgando del techo y chocolate caliente junto a la ventana.
// ---------------------------------------------------------------------------

function interiorNovio(q, t) {
  // Papel de colgadura azul con estrellas pequeñas.
  q.fillStyle = '#2f4a7a';
  q.fillRect(0, 0, ANCHO_INT, PISO);
  q.fillStyle = '#4a6aa3';
  for (let y = 4; y < PISO - 14; y += 9) {
    for (let x = ((y / 9) % 2) * 5 + 2; x < ANCHO_INT; x += 10) {
      q.fillRect(x, y, 1, 1);
      q.fillRect(x - 1, y + 1, 3, 1);
      q.fillRect(x, y + 2, 1, 1);
    }
  }
  // Zócalo claro.
  q.fillStyle = '#dfe8f3';
  q.fillRect(0, PISO - 14, ANCHO_INT, 14);
  q.fillStyle = '#b9c8dc';
  q.fillRect(0, PISO - 14, ANCHO_INT, 1);
  for (let x = 4; x < ANCHO_INT; x += 10) q.fillRect(x, PISO - 11, 6, 8);
  q.fillStyle = '#dfe8f3';
  for (let x = 5; x < ANCHO_INT; x += 10) q.fillRect(x, PISO - 10, 4, 6);

  // Piso de madera clara en tablas verticales.
  q.fillStyle = '#b07d50';
  q.fillRect(0, PISO, ANCHO_INT, ALTO_INT - PISO);
  q.fillStyle = '#946640';
  for (let x = 0; x < ANCHO_INT; x += 7) q.fillRect(x, PISO, 1, ALTO_INT - PISO);
  for (let x = 3; x < ANCHO_INT; x += 7) q.fillRect(x, PISO + ((x * 13) % 40) + 8, 7, 1);
  // Tapete crema con borde azul.
  q.fillStyle = '#3b4f8f';
  q.fillRect(14, 112, 62, 32);
  q.fillStyle = '#f1e6d2';
  q.fillRect(16, 114, 58, 28);
  // Dos filas de crucecitas rojas escalonadas, centradas en el tapete
  // (centro en x = 45) y siempre dentro del área crema.
  q.fillStyle = '#c23b3b';
  const cruz = (cx, cy) => {
    q.fillRect(cx - 1, cy, 3, 1);
    q.fillRect(cx, cy - 1, 1, 3);
  };
  for (let cx = 21; cx <= 69; cx += 8) cruz(cx, 117);
  for (let cx = 25; cx <= 65; cx += 8) cruz(cx, 138);

  ventana(q, 6, 30, 16, 22, t);

  // Mesita con dos tazas de chocolate y galletas, bajo la ventana.
  q.fillStyle = '#6b4228';
  q.fillRect(5, 84, 18, 3);
  q.fillRect(7, 87, 2, PISO + 2 - 87);
  q.fillRect(19, 87, 2, PISO + 2 - 87);
  [[8, '#f4f1e6'], [15, '#d6283a']].forEach(([x, color], i) => {
    q.fillStyle = color;
    q.fillRect(x, 79, 4, 5);
    q.fillRect(x + 4, 80, 1, 2);
    q.fillStyle = '#5a3420';
    q.fillRect(x, 79, 4, 1);
    // Vapor que sube ondulando.
    for (let k = 0; k < 4; k++) {
      const fase = (t * 6 + k * 1.3 + i * 2) % 8;
      q.fillStyle = `rgba(255,255,255,${0.5 - k * 0.1})`;
      q.fillRect(x + 1 + Math.round(Math.sin(fase) * 1), 77 - k * 2, 1, 1);
    }
  });

  // Sofá rojo con cojines navideños.
  const sx = 28;
  q.fillStyle = '#8b1f2b';
  q.fillRect(sx, 70, 36, 14);
  q.fillStyle = '#b8323e';
  q.fillRect(sx + 1, 71, 34, 12);
  q.fillStyle = '#9e2834';
  q.fillRect(sx + 17, 72, 1, 10);
  q.fillStyle = '#b8323e';
  q.fillRect(sx - 3, 78, 5, 14);
  q.fillRect(sx + 34, 78, 5, 14);
  q.fillStyle = '#8b1f2b';
  q.fillRect(sx - 3, 78, 5, 1);
  q.fillRect(sx + 34, 78, 5, 1);
  q.fillStyle = '#c8414c';
  q.fillRect(sx + 2, 83, 32, 6);
  q.fillStyle = '#8b1f2b';
  q.fillRect(sx - 3, 89, 42, 3);
  q.fillStyle = '#3a2418';
  q.fillRect(sx - 2, 92, 2, 3);
  q.fillRect(sx + 36, 92, 2, 3);
  [[sx + 4, '#2e8b4a', '#f4f1e6'], [sx + 25, '#f4f1e6', '#2e8b4a']].forEach(([cx, fondo, dibujo]) => {
    q.fillStyle = fondo;
    q.fillRect(cx, 76, 7, 7);
    q.fillStyle = dibujo;
    q.fillRect(cx + 3, 77, 1, 5);
    q.fillRect(cx + 1, 79, 5, 1);
  });

  // Cuadro con un corazón sobre el sofá.
  q.fillStyle = '#d9a93a';
  q.fillRect(37, 44, 18, 16);
  q.fillStyle = '#f6efe2';
  q.fillRect(39, 46, 14, 12);
  q.fillStyle = '#ef6f8f';
  ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'].forEach((fila, fy) => {
    [...fila].forEach((ch, fx) => {
      if (ch === 'x') q.fillRect(42 + fx, 48 + fy, 1, 1);
    });
  });

  arbol(q, 76, PISO + 2, 44, t);
  // Regalos extra amontonados junto al árbol.
  [['#ffd23f', '#d6283a', 60, 5], ['#ef7fa2', '#f4f1e6', 84, 6]].forEach(([caja, cinta, x, h]) => {
    q.fillStyle = caja;
    q.fillRect(x, PISO + 2 - h, 6, h);
    q.fillStyle = cinta;
    q.fillRect(x + 2, PISO + 2 - h, 2, h);
  });

  guirnalda(q, 0, ANCHO_INT, 2, t, 4);

  // Muérdago colgando del techo, con un leve vaivén.
  const vaiven = Math.round(Math.sin(t * 1.5));
  const mx = 46 + vaiven;
  q.fillStyle = '#d6283a';
  q.fillRect(46, 6, 1, 20);
  q.fillRect(mx - 2, 26, 5, 2);
  q.fillStyle = '#2e8b4a';
  q.fillRect(mx - 4, 28, 3, 2);
  q.fillRect(mx + 2, 28, 3, 2);
  q.fillRect(mx - 3, 30, 2, 2);
  q.fillRect(mx + 2, 30, 2, 2);
  q.fillStyle = '#f4f8fd';
  q.fillRect(mx, 29, 1, 1);
  q.fillRect(mx - 1, 31, 1, 1);
  q.fillRect(mx + 1, 31, 1, 1);
}

function interiorPapaConMesa(q, t, ancho) {
  interiorPapa(q, t, ancho);
  mesaPapa(q, t);
}

export const INTERIORES = {
  mama: { fondo: interiorMama, delante: null },
  papa: { fondo: interiorPapaConMesa, delante: null },
  novio: { fondo: interiorNovio, delante: null },
};
