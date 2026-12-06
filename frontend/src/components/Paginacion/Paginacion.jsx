import './Paginacion.scss';

/**
 * Botones Anterior / Siguiente y "Página X de Y".
 * No guarda estado: la página la decide el padre y se la cambia con onCambiar.
 */
function Paginacion({ page, totalPages, onCambiar }) {
  if (totalPages <= 1) return null; // con una sola página no hace falta

  return (
    <nav className="paginacion" aria-label="Paginación">
      <button className="boton boton--secundario boton--pequeno" disabled={page <= 1} onClick={() => onCambiar(page - 1)}>
        ← Anterior
      </button>
      <span className="paginacion__texto">
        Página {page} de {totalPages}
      </span>
      <button
        className="boton boton--secundario boton--pequeno"
        disabled={page >= totalPages}
        onClick={() => onCambiar(page + 1)}
      >
        Siguiente →
      </button>
    </nav>
  );
}

export default Paginacion;
