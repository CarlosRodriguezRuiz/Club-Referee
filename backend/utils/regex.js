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

module.exports = {
  telefonoRegex,
  emailRegex,
};