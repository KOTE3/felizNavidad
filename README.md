# Una Navidad con todos

Juego web en pixel art, diseñado para celular. El mundo es un pueblo nevado con tres casas familiares; a cada casa se llega recorriendo un camino con rompecabezas y, al entrar, se encuentran los mensajes de quienes viven allí.

## Ejecución local

Los módulos de JavaScript requieren servirse por HTTP (no funcionan abriendo el archivo directamente):

```bash
python -m http.server 5173
```

Luego abrir `http://localhost:5173`.

## Estructura

| Ruta | Contenido |
|---|---|
| `index.html` | Estructura de la página e interfaz (portada, contador, diálogos). |
| `css/estilos.css` | Estilos de la interfaz. |
| `js/datos.js` | Casas, familias, caminos y decoración. Aquí se editan nombres y textos. |
| `js/sprites.js` | Sprites en pixel art definidos como mapas de caracteres. |
| `js/pueblo.js` | Dibujo del pueblo: fondo, casas, árbol, faroles y nevada. |
| `js/main.js` | Ciclo de juego, movimiento del personaje, entrada táctil e interfaz. |

## Estado

- [x] Pueblo con tres casas y personaje que camina al tocar.
- [ ] Rompecabezas de cada camino.
- [ ] Interiores de las casas con mensajes.
- [ ] Mensaje final.
- [ ] Publicación en GitHub Pages.
