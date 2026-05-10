# Modern Sudoku SPA

Una Single-Page Application (SPA) moderna, limpia y funcional para jugar Sudoku, construida completamente con tecnologías web estándar (HTML5, CSS3, JavaScript ES6+). Diseñada con un enfoque "Mobile-First", accesibilidad (WCAG AA) y una estética minimalista ("Light Mode").

## ✨ Características Principales

* **Generador Integrado:** Crea tableros únicos e instantáneos en el navegador mediante un eficiente algoritmo de *backtracking*.
* **Niveles de Dificultad:** Fácil, Medio y Difícil (ajustan el número de celdas vacías generadas).
* **Validación en Tiempo Real:** Los números incorrectos se resaltan visualmente en rojo. Se permite un máximo de 3 errores antes de terminar la partida.
* **Modo Notas (Lápiz):** Permite colocar números pequeños (candidatos) dentro de una celda vacía para planificar la resolución.
* **Sistema de Pistas (Hints):** Revela el número correcto en la celda seleccionada a costa de una penalización de 30 segundos en el temporizador.
* **Controles Duales:** Soporte total para teclado físico (flechas direccionales y teclado numérico) y teclado táctil en pantalla optimizado para móviles.
* **Persistencia Inteligente:** El estado del tablero, las notas, el temporizador y los errores se guardan automáticamente en `localStorage`. Nunca perderás tu progreso al recargar.
* **Condición de Victoria:** Detección automática al completar el tablero sin errores, con un resumen de tiempo empleado.

## 🛠️ Tecnologías Utilizadas

* **HTML5:** Estructura semántica.
* **CSS3:** Flexbox y CSS Grid para layouts responsivos. Sistema de temas basado en variables CSS (`--color-primary`, `--color-bg`, etc.).
* **JavaScript (ES6+):** Lógica del juego orientada a objetos (POO), generación procedural y manipulación dinámica del DOM sin frameworks externos.

## 🚀 Cómo Jugar

Al ser un proyecto "Vanilla" puramente frontend, no requiere instalación de dependencias como `npm` ni servidores en la nube.

1. Descarga o clona los archivos de este directorio.
2. Abre el archivo `index.html` en tu navegador web de preferencia (Chrome, Edge, Firefox, Safari).
3. Selecciona una dificultad y ¡disfruta del juego!

*(Nota: Para una mejor experiencia durante el desarrollo o si deseas editar el código y ver los cambios en tiempo real, se recomienda utilizar la extensión "Live Server" en VS Code).*

## 🎨 Especificaciones de Diseño

El proyecto incorpora un sistema de diseño estricto centrado en la usabilidad:
* **Paleta de Colores:** Fondo blanco (`#FFFFFF`) con bordes sutiles grises (`#E0E0E0`). Detalles interactivos en Verde Menta (`#10B981`) y Azul (`#2563EB`).
* **Grid Destacado:** Los sub-bloques de 3x3 del Sudoku están separados por bordes más oscuros y gruesos (`#9CA3AF`) para guiar visualmente al usuario.
* **Interacción Táctil:** Todos los elementos clickeables (botones, celdas) cuentan con un tamaño mínimo (Touch Target) de `44px`.
* **Tipografía:** Utiliza `Inter` para una lectura clara de los números y menús.

## 🎮 Controles de Teclado (PC)

* **Navegación:** Teclas de flecha (`↑`, `↓`, `←`, `→`).
* **Ingresar Número:** Teclas del `1` al `9`.
* **Borrar Celda:** Tecla `Backspace`, `Delete` o `0`.
