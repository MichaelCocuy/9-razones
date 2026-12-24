<div align="center">

# 💝 9 razones para amarte

**Una página de regalo interactiva: nueve razones que se abren en orden, cada una acompañada de una sorpresa física.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![Sin dependencias](https://img.shields.io/badge/dependencias-0-8a4fd3)
![GitHub Pages](https://img.shields.io/badge/deploy-GitHub%20Pages-222?logo=github)

[**Ver la página →**](https://michaelcocuy.github.io/9-razones/)

<img src="docs/portada.jpg" alt="Dedicatoria escrita con estrellas" width="230">
&nbsp;
<img src="docs/razones.jpg" alt="Rosa de luz con la razón número siete" width="230">
&nbsp;
<img src="docs/carta.jpg" alt="Tinto y piecitos de luz con la razón número seis" width="230">

</div>

## Qué es

Un acompañante digital para un calendario de sorpresas de nueve casillas. Quien recibe el regalo escanea un código QR, mantiene el dedo sobre la pantalla y cada razón aparece como una escultura de luz en 3D. Luego abre la casilla física con el mismo número.

## Características

- **Esculturas de luz.** Más de 40.000 puntos forman una figura distinta para cada razón: una casa, un corazón reparado con oro, una mirada, unas alas, un abrazo, un tinto con piecitos, una rosa, un globo y una galaxia.
- **Se vive con el dedo.** Mantener presionado reúne la luz hasta que estalla; arrastrar gira la figura.
- **Dedicatoria con estrellas.** Al abrir la página, las estrellas escriben para quién es y se convierten en la caja; al final escriben la despedida.
- **Escena final.** Después de la razón 9 aparece un árbol de Navidad con la invitación.
- **Música generada en vivo.** Una cajita de música hecha con Web Audio, sin archivos y con botón para silenciar.
- **Desbloqueo en orden.** Al abrirla siempre empieza en la razón 1; las ya leídas quedan disponibles en los números de abajo (`localStorage`).
- **Pensada para celular.** Ajusta sola la calidad si el equipo se queda corto; funciona con teclado y respeta `prefers-reduced-motion`.
- **Sin dependencias.** WebGL 2 directo, sin librerías ni build.

## Cómo funciona

| Paso | Qué pasa |
| :--: | --- |
| 1 | Se abre la página desde el QR y se mantiene presionada la caja de regalo. |
| 2 | Una pantalla explica que este adviento no se abre por días, sino por razones. |
| 3 | Aparece el número de la razón; se mantiene presionado para descubrirla. |
| 4 | Se abre la casilla del calendario físico con el mismo número. |
| 5 | Se repite hasta la razón 9, que cierra con una invitación. |

## Personalización

Todo el contenido editable está en el objeto `CONFIG`, al inicio del `<script>` de `index.html`:

```js
const CONFIG = {
  dedicatoria: [ ... ], // frase inicial escrita con estrellas
  cierre: [ ... ],      // frase final escrita con estrellas
  razones: [ ... ],     // las nueve razones, en orden
  final: { antes, invitacion } // escena que aparece tras la última
};
```

## Vista previa

Agrega `?preview` a la URL para desbloquear todas las razones sin recorrerlas en orden. En este modo no se guarda el avance:

```
https://michaelcocuy.github.io/9-razones/?preview
```

Para probar en local basta con abrir `index.html` en el navegador. La figura de cada razón se define en `formas.js`, en el mismo orden.

## Despliegue

El sitio se publica con GitHub Pages desde la rama `main`:

1. **Settings → Pages**
2. En *Branch*, seleccionar `main` y la carpeta `/ (root)`
3. Guardar; la página queda disponible en uno o dos minutos

## Estructura

```
.
├── index.html     # estructura, estilos y textos (CONFIG)
├── formas.js      # las esculturas
├── escena.js      # motor WebGL: partículas, transiciones y resplandor
├── regalo.js      # recorrido, gestos y avance
├── musica.js      # cajita de música
├── fonts/         # Bodoni Moda y Figtree (licencia OFL)
└── docs/          # capturas e imagen para compartir el enlace
```

## Tecnologías

HTML5, CSS3, WebGL 2 (GLSL), Web Audio y JavaScript sin librerías. Tipografías: Bodoni Moda y Figtree, incluidas en el repositorio.

---

<div align="center">
Hecho con 💜 por <a href="https://github.com/MichaelCocuy">MichaelCocuy</a>
</div>
