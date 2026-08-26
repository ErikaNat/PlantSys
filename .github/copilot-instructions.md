# Instrucciones de proyecto para GitHub Copilot — PlantSys

Este archivo define el contexto que Copilot debe usar automáticamente al generar
código, revisar Pull Requests o responder en Copilot Chat dentro de este repositorio.

## Sobre el proyecto

PlantSys es un sistema de gestión de ventas de plantas para un vivero. Es una
aplicación web sin backend: todos los datos se manejan **en memoria**, con
arrays de JavaScript definidos en `js/data.js` (`window.plantas`, `window.ventas`,
`window.clientes`). No hay base de datos, no hay autenticación, no hay build tools.

## Reglas técnicas que Copilot debe respetar

- Usar únicamente HTML5, CSS3 y JavaScript vanilla (ES6+). No sugerir frameworks
  (React, Vue, jQuery), ni librerías externas, ni gestores de paquetes.
- No usar `localStorage`, `fetch` a APIs externas, ni ningún tipo de persistencia
  fuera de los arrays en memoria definidos en `js/data.js`.
- Cada área funcional (plantas, ventas, clientes) tiene su propio archivo
  `.html` y su propio archivo `.js`. No mezclar lógica de una sección en el
  archivo de otra.
- Los IDs de los registros se generan con `generarId()` de `js/utils.js`.
- Formatear moneda con `formatoMoneda()` y fechas con `formatoFecha()`
  (ambas en `js/utils.js`), no reinventar el formato en cada módulo.
- Al eliminar un registro, siempre usar `confirmarEliminacion()` antes de quitarlo
  del array correspondiente.
- Regla de negocio importante: al registrar una venta en `ventas.js`, se debe
  descontar la cantidad vendida del `stock` de la planta correspondiente en
  `window.plantas`. Al eliminar una venta, el stock debe restituirse.
- Mantener accesibilidad básica: usar `<label>` asociado a cada `<input>`,
  mensajes de error/confirmación con `aria-live="polite"`, y asegurar que los
  elementos interactivos sean alcanzables por teclado.
- Seguir la paleta y clases ya definidas en `css/styles.css`
  (`.data-table`, `.form-grid`, `.btn-primary`, `.btn-danger`) en vez de crear
  estilos nuevos para tablas o formularios.
- Comentar en español, con comentarios breves que expliquen el "por qué" de
  decisiones no triviales, no el "qué" (el código ya lo dice).

## Reglas para revisión de Pull Requests

Al revisar un PR, señalar especialmente:
- Funciones que dupliquen lógica ya existente en `utils.js`.
- Falta de validación de campos numéricos o de fechas.
- Cambios que rompan la relación entre ventas y stock de plantas.
- Código JavaScript fuera del archivo del módulo correspondiente.
- Ausencia de manejo de casos vacíos (listas sin registros, campos vacíos).
