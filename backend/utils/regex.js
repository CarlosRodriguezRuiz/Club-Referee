/**
 * @file Expresiones regulares reutilizables para validar datos de entrada.
 */

/**
 * Teléfono español: 9 dígitos y empieza por 6, 7, 8 o 9.
 * Ejemplos válidos: 600111222, 912345678.
 * @type {RegExp}
 */
const telefonoRegex = /^[6-9]\d{8}$/;

/**
 * Email con formato básico: texto@dominio.extensión, sin espacios.
 * @type {RegExp}
 */
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Temporada deportiva: un año (2026) o dos años seguidos con guion (2026-2027).
 * El grupo (-\d{4})? hace opcional el segundo año. Que el segundo sea
 * el primero + 1 se comprueba aparte en el validador.
 * @type {RegExp}
 */
const temporadaRegex = /^\d{4}(-\d{4})?$/;

module.exports = {
  telefonoRegex,
  emailRegex,
  temporadaRegex,
};