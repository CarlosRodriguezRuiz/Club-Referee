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

/**
 * Hora en formato 24 h HH:MM, de 00:00 a 23:59.
 * [01]\d cubre 00-19 y 2[0-3] cubre 20-23; [0-5]\d son los minutos 00-59.
 * @type {RegExp}
 */
const horaRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

module.exports = {
  telefonoRegex,
  emailRegex,
  temporadaRegex,
  horaRegex,
};