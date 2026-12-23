# Una Navidad con todos

Juego web en pixel art, diseñado para celular. El mundo es un pueblo nevado con tres casas familiares; a cada casa se llega recorriendo un camino con rompecabezas y, al entrar, se encuentran los mensajes de quienes viven allí.

## Ejecución local

Los módulos de JavaScript requieren servirse por HTTP (no funcionan abriendo el archivo directamente):

```bash
python -m http.server 5173
```

Luego abrir `http://localhost:5173`.

Para empezar una partida desde cero, abrir la dirección con `?reiniciar` (por ejemplo `http://localhost:5173/?reiniciar`): se borra el progreso guardado en el navegador y el parámetro se elimina de la dirección.

## Estructura

| Ruta | Contenido |
|---|---|
| `index.html` | Estructura de la página e interfaz (portada, cartas, álbum y mensaje final). |
| `css/estilos.css` | Estilos de la interfaz. |
| `js/datos.js` | Casas, familias, caminos y decoración. Aquí se editan nombres y textos. |
| `js/sprites.js` | Sprites en pixel art definidos como mapas de caracteres. |
| `js/pueblo.js` | Dibujo del pueblo: fondo, casas, árbol, faroles y nevada. |
| `js/main.js` | Ciclo de juego, escenas, movimiento del personaje, entrada táctil e interfaz. |
| `js/rompecabezas/luces.js` | Rompecabezas «Enciende el camino»: girar tramos de guirnalda hasta conectar el enchufe con la casa. |
| `js/rompecabezas/hielo.js` | Rompecabezas «Camino de hielo»: deslizarse sobre un lago congelado hasta detenerse en la puerta. |
| `js/rompecabezas/regalos.js` | Rompecabezas «Abre paso»: arrastrar cajas de regalo para liberar el paso del trineo. |
| `js/rompecabezas/regalos-logica.js` | Reglas y solucionador (búsqueda en anchura) del rompecabezas de regalos; sin dependencias del navegador. |
| `js/rompecabezas/regalos-niveles.js` | Niveles del rompecabezas de regalos, validados con el solucionador. |
| `js/familia.js` | Sprites de los familiares en pixel art. |
| `js/interiores.js` | Decorado navideño del interior de cada casa. |
| `js/interior.js` | Escena del interior: familiares animados, detección de toques y marca de mensajes leídos. |
| `js/album.js` | Álbum de fotos en memoria del papá: portada, fotos en secuencia y sobre sellado con el mensaje. |
| `js/fuegos.js` | Fuegos artificiales de la celebración final, lanzados desde las tres casas. |
| `js/musica.js` | Música de fondo en bucle con volumen según el ambiente (más bajo dentro de las casas). |
| `fotos/papa/` | Fotos del álbum, reducidas y sin metadatos. |
| `musica/` | Canciones de fondo: `miBurritoSabanero.m4a`, `losPecesEnElRio.m4a`, `antonTiruriruriru.m4a` y `campanaSobreCampana.m4a`, en ese orden. |

## Estado

- [x] Pueblo con tres casas y personaje que camina al tocar.
- [x] Rompecabezas de luces (casa de la familia de mamá).
- [x] Rompecabezas de hielo (casa de la familia de papá).
- [x] Rompecabezas de regalos deslizantes (casa del novio).
- [x] Interiores de las tres casas (las de las familias de mamá y papá, con cámara desplazable).
- [x] Álbum en memoria del papá y cajita de mensajes de Tía Karol.
- [ ] Mensajes de cada familiar (en `js/datos.js`, campo `mensaje`).
- [x] Celebración final: fuegos artificiales al salir de la última casa y mensaje de cierre.
- [ ] Publicación en GitHub Pages.
