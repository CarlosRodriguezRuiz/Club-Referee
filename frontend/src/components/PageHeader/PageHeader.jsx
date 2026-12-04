import './PageHeader.scss';

/**
 * Cabecera de cada página: título, subtítulo opcional y,
 * a la derecha, los botones que reciba como children.
 */
function PageHeader({ titulo, subtitulo, children }) {
  return (
    <header className="page-header">
      <div>
        <h1 className="page-header__titulo">{titulo}</h1>
        {subtitulo && <p className="page-header__subtitulo">{subtitulo}</p>}
      </div>
      {children && <div className="page-header__acciones">{children}</div>}
    </header>
  );
}

export default PageHeader;
