/* ============================================================
   PLANTSYS — data.js
   Fuente única de datos EN MEMORIA para todo el sistema.
   No hay backend ni base de datos: los arrays viven mientras
   la pestaña del navegador esté abierta.

   Cada feature branch (plantas, ventas, clientes) debe leer y
   escribir sobre estos mismos arrays para mantener consistencia
   entre módulos (ej: una venta descuenta stock de una planta).
   ============================================================ */

// Área 1: catálogo de plantas
// Estructura esperada de cada registro:
// { id, nombre, especie, categoria, precio, stock, luz, riego, imagen }
window.plantas = [];

// Área 2: ventas registradas
// Estructura esperada de cada registro:
// { id, clienteId, fecha, plantaId, cantidad, precioUnitario, total, formaPago }
window.ventas = [];

// Área 3: clientes
// Estructura esperada de cada registro:
// { id, nombre, telefono, email, direccion }
window.clientes = [];
