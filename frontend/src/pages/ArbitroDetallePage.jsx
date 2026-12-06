import { Link, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader/PageHeader';
import EstadoChip from '../components/EstadoChip/EstadoChip';
import { useFetch } from '../hooks/useFetch';
import { getAgendaArbitro } from '../services/arbitros.service';
import { formatearFecha, formatearHora } from '../utils/fechas';
import './ArbitroDetallePage.scss';

/** Ficha de un árbitro: sus datos y su agenda de designaciones (vista con JOIN del backend). */
function ArbitroDetallePage() {
  const { id } = useParams();
  const { loading, result, error } = useFetch(() => getAgendaArbitro(id), [id]);

  if (loading) return <p className="aviso">Cargando ficha…</p>;

  if (error) {
    return (
      <>
        <p className="aviso aviso--error">{error}</p>
        <Link to="/arbitros">← Volver a árbitros</Link>
      </>
    );
  }

  const { arbitro, designaciones } = result;

  return (
    <>
      <Link className="enlace-volver" to="/arbitros">
        ← Árbitros
      </Link>

      <PageHeader titulo={`${arbitro.nombre} ${arbitro.apellidos}`} subtitulo={arbitro.municipio || 'Sin municipio'}>
        <Link className="boton boton--secundario" to={`/arbitros/${arbitro.id_arbitro}/editar`}>
          Editar
        </Link>
      </PageHeader>

      <div className="ficha">
        <section className="tarjeta">
          <h2 className="tarjeta__titulo">Datos</h2>
          <dl className="ficha__datos">
            <dt>Teléfono</dt>
            <dd>
              <a href={`tel:${arbitro.telefono}`}>{arbitro.telefono}</a>
            </dd>
            <dt>Email</dt>
            <dd>{arbitro.email ? <a href={`mailto:${arbitro.email}`}>{arbitro.email}</a> : '—'}</dd>
            <dt>Coche</dt>
            <dd>{arbitro.tiene_coche ? 'Sí' : 'No'}</dd>
            <dt>Estado</dt>
            <dd>
              <EstadoChip estado={arbitro.activo ? 'activo' : 'inactivo'} />
            </dd>
          </dl>
        </section>

        <section className="tarjeta">
          <h2 className="tarjeta__titulo">Agenda ({designaciones.length})</h2>

          {designaciones.length === 0 ? (
            <p className="ficha__vacio">No tiene designaciones.</p>
          ) : (
            <ul className="agenda">
              {designaciones.map((d) => (
                <li key={d.id_designacion} className="agenda__item">
                  <div className="agenda__cuando">
                    <b>{formatearFecha(d.inicio)}</b>
                    <span>
                      {formatearHora(d.inicio)} – {formatearHora(d.fin)}
                    </span>
                  </div>
                  <div className="agenda__donde">
                    <b>{d.competicion || 'Competición sin nombre'}</b>
                    <span>
                      {d.sede} · {d.municipio}
                      {d.campo && ` · ${d.campo}`}
                    </span>
                    <span>{d.rol}</span>
                    {d.motivo_rechazo && <span className="agenda__motivo">Motivo: {d.motivo_rechazo}</span>}
                  </div>
                  <EstadoChip estado={d.estado} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

export default ArbitroDetallePage;
