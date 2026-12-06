import './EstadoChip.scss';

// Texto que se ve para cada estado de la BBDD
const TEXTOS = {
  sin_avisar: 'Sin avisar',
  avisada: 'Avisada',
  confirmada: 'Confirmada',
  rechazada: 'Rechazada',
  activo: 'Activo',
  inactivo: 'Inactivo',
};

/**
 * Etiqueta de color según el estado. El color sale de la clase modificadora BEM:
 * <EstadoChip estado="confirmada" /> → class="estado-chip estado-chip--confirmada"
 */
function EstadoChip({ estado }) {
  return <span className={`estado-chip estado-chip--${estado}`}>{TEXTOS[estado] ?? estado}</span>;
}

export default EstadoChip;
