/* ============================================================
   PLANTSYS — utils.js
   Funciones compartidas por los módulos de plantas, ventas
   y clientes. Se amplía a medida que se implementan features.
   ============================================================ */

/**
 * Genera un ID incremental simple para un array de registros en memoria.
 * @param {Array<{id:number}>} coleccion
 * @returns {number}
 */
function generarId(coleccion) {
  if (!coleccion.length) return 1;
  return Math.max(...coleccion.map((item) => item.id)) + 1;
}

/**
 * Formatea un número como moneda local (Bs).
 * @param {number} valor
 * @returns {string}
 */
function formatoMoneda(valor) {
  return `Bs ${Number(valor).toFixed(2)}`;
}

/**
 * Formatea una fecha ISO (yyyy-mm-dd) a formato legible dd/mm/yyyy.
 * @param {string} fechaIso
 * @returns {string}
 */
function formatoFecha(fechaIso) {
  if (!fechaIso) return "";
  const [anio, mes, dia] = fechaIso.split("-");
  return `${dia}/${mes}/${anio}`;
}

/**
 * Muestra un mensaje de confirmación estándar antes de eliminar un registro.
 * @param {string} nombreRegistro
 * @returns {boolean}
 */
function confirmarEliminacion(nombreRegistro) {
  return window.confirm(`¿Seguro que deseas eliminar "${nombreRegistro}"?`);
}
