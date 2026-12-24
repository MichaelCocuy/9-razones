<div align="center">

# 💝 9 razones para amarte

**Una página de regalo interactiva: nueve razones que se abren en orden, cada una acompañada de una sorpresa física.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![Sin dependencias](https://img.shields.io/badge/dependencias-0-8a4fd3)
![GitHub Pages](https://img.shields.io/badge/deploy-GitHub%20Pages-222?logo=github)

[**Ver la página →**](https://michaelcocuy.github.io/9-razones/)

<img src="docs/portada.png" alt="Portada: una pareja en un bote mira los farolillos sobre un lago de noche" width="260">
&nbsp;&nbsp;
<img src="docs/razones.png" alt="Los nueve faroles, cuatro ya encendidos" width="260">
&nbsp;&nbsp;
<img src="docs/carta.png" alt="Carta abierta con una de las razones" width="260">

</div>

## Qué es

Un acompañante digital para un calendario de sorpresas de nueve casillas. Quien recibe el regalo escanea un código QR, lee una razón en pantalla y luego abre la casilla física con el mismo número. Cada razón desbloquea la siguiente.

## Características

- **Sin dependencias.** Todo vive en `index.html`, más las tipografías en `fonts/`: sin frameworks y sin build.
- **Desbloqueo en orden.** La razón 1 está disponible desde el inicio; cada una habilita la que sigue.
- **Carta con sello de lacre.** El sello se parte, el sobre se abre y la razón aparece como tinta sobre el papel.
- **Cielo que se va llenando.** Cada razón es un farolillo; al leerla se enciende y el cielo, dibujado en `canvas`, gana más luces.
- **Escena final.** Al cerrar la razón 9 el cielo se llena de faroles y aparece la invitación.
- **Progreso guardado.** El avance se conserva en `localStorage`, así que puede cerrar la página y continuar después.
- **Pensada para celular.** Diseño adaptable, con soporte para `prefers-reduced-motion` y navegación por teclado.

## Cómo funciona

| Paso | Qué pasa |
| :--: | --- |
| 1 | Se abre la página desde el QR y se lee el instructivo. |
| 2 | Se toca el farol que está brillando y se lee la carta. |
| 3 | Se abre la casilla del calendario físico con el mismo número. |
| 4 | Se repite hasta la razón 9, que cierra con una invitación. |

## Personalización

Todo el contenido editable está en el objeto `CONFIG`, al inicio del `<script>` de `index.html`:

```js
const CONFIG = {
  nombre: "...",     // a quién va dirigido
  de: "...",         // quién firma
  razones: [ ... ],  // las nueve razones, en orden
  final: { antes, invitacion, despedida } // escena que aparece tras la última
};
```

## Vista previa

Agrega `?preview` a la URL para desbloquear todas las razones sin recorrerlas en orden. En este modo no se guarda el avance:

```
https://michaelcocuy.github.io/9-razones/?preview
```

Para probar en local basta con abrir `index.html` en el navegador.

## Despliegue

El sitio se publica con GitHub Pages desde la rama `main`:

1. **Settings → Pages**
2. En *Branch*, seleccionar `main` y la carpeta `/ (root)`
3. Guardar; la página queda disponible en uno o dos minutos

## Estructura

```
.
├── index.html     # la página completa: estructura, estilos y lógica
├── fonts/         # Rosarivo y Alegreya Sans (licencia OFL)
├── docs/          # capturas e imagen para compartir el enlace
└── README.md
```

## Tecnologías

HTML5, CSS3 (animaciones con `@keyframes` y `clip-path`), SVG, Canvas 2D y JavaScript sin librerías. Tipografías: Rosarivo y Alegreya Sans, incluidas en el repositorio.

---

<div align="center">
Hecho con 💜 por <a href="https://github.com/MichaelCocuy">MichaelCocuy</a>
</div>
