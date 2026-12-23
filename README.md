<div align="center">

# 💝 9 razones para amarte

**Una página de regalo interactiva: nueve razones que se abren en orden, cada una acompañada de una sorpresa física.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![Sin dependencias](https://img.shields.io/badge/dependencias-0-8a4fd3)
![GitHub Pages](https://img.shields.io/badge/deploy-GitHub%20Pages-222?logo=github)

[**Ver la página →**](https://michaelcocuy.github.io/9-razones/)

<img src="docs/portada.png" alt="Portada con farolillos subiendo sobre un cielo morado" width="260">
&nbsp;&nbsp;
<img src="docs/razones.png" alt="Rejilla con las nueve razones" width="260">

</div>

## Qué es

Un acompañante digital para un calendario de sorpresas de nueve casillas. Quien recibe el regalo escanea un código QR, lee una razón en pantalla y luego abre la casilla física con el mismo número. Cada razón desbloquea la siguiente.

## Características

- **Un solo archivo.** Todo vive en `index.html`: sin frameworks, sin build y sin dependencias.
- **Desbloqueo en orden.** La razón 1 está disponible desde el inicio; cada una habilita la que sigue.
- **Carta animada.** Cada razón aparece en una carta que se escribe letra por letra, con una explosión de corazones.
- **Cielo de farolillos.** Fondo morado con farolillos de papel dibujados en CSS, a distintas profundidades y velocidades.
- **Progreso guardado.** El avance se conserva en `localStorage`, así que puede cerrar la página y continuar después.
- **Pensada para celular.** Diseño adaptable, con soporte para `prefers-reduced-motion` y navegación por teclado.

## Cómo funciona

| Paso | Qué pasa |
| :--: | --- |
| 1 | Se abre la página desde el QR y se lee el instructivo. |
| 2 | Se toca la razón que está brillando y se lee la carta. |
| 3 | Se abre la casilla del calendario físico con el mismo número. |
| 4 | Se repite hasta la razón 9, que cierra con una invitación. |

## Personalización

Todo el contenido editable está en el objeto `CONFIG`, al inicio del `<script>` de `index.html`:

```js
const CONFIG = {
  nombre: "...",     // a quién va dirigido
  de: "...",         // quién firma
  razones: [ ... ],  // las nueve razones, en orden
  final: "..."       // mensaje extra que aparece en la última
};
```

## Vista previa

Agrega `?preview` a la URL para desbloquear todas las razones sin recorrerlas en orden:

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
├── docs/          # capturas usadas en este README
└── README.md
```

## Tecnologías

HTML5, CSS3 (animaciones con `@keyframes`, `clip-path` y `backdrop-filter`) y JavaScript sin librerías. Tipografías: Playfair Display y Poppins, servidas desde Google Fonts.

---

<div align="center">
Hecho con 💜 por <a href="https://github.com/MichaelCocuy">MichaelCocuy</a>
</div>
