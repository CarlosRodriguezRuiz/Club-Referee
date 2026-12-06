import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader/PageHeader';
import Paginacion from '../components/Paginacion/Paginacion';
import { useFetch } from '../hooks/useFetch';
import { getDesignacionesDetalle, cambiarEstado, deleteDesignacion } from '../services/designaciones.service';
import { getCompeticiones } from '../services/competiciones.service';
import { formatearFecha, formatearHora } from '../utils/fechas';
import { mensajeError } from '../utils/errores';
import './DesignacionesPage.scss';

// [valor en la BBDD, texto que se ve]
const ESTADOS = [
  ['sin_avisar', 'Sin avisar'],
  ['avisada', 'Avisada'],
  ['confirmada', 'Confirmada'],
  ['rechazada', 'Rechazada'],
];

function DesignacionesPage() {
  // Los filtros viven en la URL: /designaciones?fecha=2026-12-13&estado=avisada&page=2
  const [searchParams, setSearchParams] = useSearchParams();
  const fecha = searchParams.get('fecha') || '';
  const competicion = searchParams.get('competicion') || '';
  const estado = searchParams.get('estado') || '';
  const page = Number(searchParams.get('page')) || 1;

  const { loading, result, error, recargar } = useFetch(
    () => getDesignacionesDetalle({ fecha, competicion, estado, page }),
    [fecha, competicion, estado, page]
  );
  const { result: competiciones } = useFetch(getCompeticiones, []); // para el select del filtro
  const [aviso, setAviso] = useState(null);

  /** Cambia un filtro en la URL. Al filtrar se vuelve a la página 1. */
  const handleFiltro = (e) => {
    const nuevos = new URLSearchParams(searchParams);
    if (e.target.value) {
      nuevos.set(e.target.name, e.target.value);
    } else {
      nuevos.delete(e.target.name); // filtro vacío: fuera de la URL
    }
    nuevos.delete('page');
    setSearchParams(nuevos);
  };

  const cambiarPagina = (nueva) => {
    const nuevos = new URLSearchParams(searchParams);
    nuevos.set('page', nueva);
    setSearchParams(nuevos);
  };

  const handleEstado = async (designacion, nuevoEstado) => {
    let motivo;
    if (nuevoEstado === 'rechazada') {
      // Regla de negocio del backend: al rechazar, el motivo es obligatorio
      motivo = window.prompt(`¿Por qué rechaza ${designacion.arbitro} esta designación?`);
      if (!motivo) return; // canceló o lo dejó vacío: no cambiamos nada
    }

    try {
      const data = await cambiarEstado(designacion.id_designacion, nuevoEstado, motivo);
      setAviso({ tipo: 'exito', texto: `${designacion.arbitro}: ${data.msg.toLowerCase()}` });
      recargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeError(err) });
    }
  };

  const handleBorrar = async (designacion) => {
    if (!window.confirm(`¿Quitar a ${designacion.arbitro} de este turno?`)) return;
    try {
      const data = await deleteDesignacion(designacion.id_designacion);
      setAviso({ tipo: 'exito', texto: data.msg });
      if (result.designaciones.length === 1 && page > 1) {
        cambiarPagina(page - 1);
      } else {
        recargar();
      }
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeError(err) });
    }
  };

  const hayFiltros = fecha || competicion || estado;

  return (
    <>
      <PageHeader titulo="Designaciones" subtitulo={result ? `${result.total} ${result.total === 1 ? 'designación' : 'designaciones'}` : 'Qué árbitro va a cada turno'}>
        <Link className="boton" to="/designaciones/nueva">
          + Nueva designación
        </Link>
      </PageHeader>

      <form className="filtros" onSubmit={(e) => e.preventDefault()}>
        <label className="formulario__campo">
          Fecha
          <input type="date" name="fecha" value={fecha} onChange={handleFiltro} />
        </label>
        <label className="formulario__campo">
          Competición
          <select name="competicion" value={competicion} onChange={handleFiltro}>
            <option value="">Todas</option>
            {competiciones?.map((c) => (
              <option key={c.id_competicion} value={c.id_competicion}>
                {c.nombre || `Competición ${c.id_competicion}`}
              </option>
            ))}
          </select>
        </label>
        <label className="formulario__campo">
          Estado
          <select name="estado" value={estado} onChange={handleFiltro}>
            <option value="">Todos</option>
            {ESTADOS.map(([valor, texto]) => (
              <option key={valor} value={valor}>
                {texto}
              </option>
            ))}
          </select>
        </label>
        {hayFiltros && (
          <button className="boton boton--secundario filtros__limpiar" type="button" onClick={() => setSearchParams({})}>
            Quitar filtros
          </button>
        )}
      </form>

      {aviso && <p className={`aviso aviso--${aviso.tipo}`}>{aviso.texto}</p>}
      {error && <p className="aviso aviso--error">{error}</p>}
      {loading && !result && <p className="aviso">Cargando designaciones…</p>}
      {result && result.designaciones.length === 0 && (
        <p className="aviso">{hayFiltros ? 'No hay designaciones con estos filtros.' : 'Todavía no hay designaciones.'}</p>
      )}

      {result && result.designaciones.length > 0 && (
        <>
          <div className="tabla">
            <table>
              <thead>
                <tr>
                  <th>Cuándo</th>
                  <th>Dónde</th>
                  <th>Árbitro</th>
                  <th>Estado</th>
                  <th>
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.designaciones.map((d) => (
                  <tr key={d.id_designacion}>
                    <td>
                      <b>{formatearFecha(d.inicio)}</b>
                      <div className="designaciones__sub">
                        {formatearHora(d.inicio)} – {formatearHora(d.fin)}
                      </div>
                    </td>
                    <td className="designaciones__donde">
                      {d.competicion || 'Sin nombre'}
                      <div className="designaciones__sub">
                        {d.sede}
                        {d.campo && ` · ${d.campo}`}
                      </div>
                    </td>
                    <td>
                      <Link to={`/arbitros/${d.id_arbitro}`}>{d.arbitro}</Link>
                      <div className="designaciones__sub">
                        {d.rol}
                        {d.hora_llegada && ` · llega ${d.hora_llegada.slice(0, 5)}`}
                      </div>
                    </td>
                    <td>
                      {/* El color del select sigue al estado: designaciones__estado--confirmada, etc. */}
                      <select
                        className={`designaciones__estado designaciones__estado--${d.estado}`}
                        value={d.estado}
                        onChange={(e) => handleEstado(d, e.target.value)}
                        aria-label={`Estado de ${d.arbitro}`}
                      >
                        {ESTADOS.map(([valor, texto]) => (
                          <option key={valor} value={valor}>
                            {texto}
                          </option>
                        ))}
                      </select>
                      {d.motivo_rechazo && <div className="designaciones__motivo">{d.motivo_rechazo}</div>}
                    </td>
                    <td>
                      <div className="tabla__acciones">
                        <Link
                          className="boton boton--secundario boton--pequeno"
                          to={`/designaciones/${d.id_designacion}/editar`}
                        >
                          Editar
                        </Link>
                        <button className="boton boton--peligro boton--pequeno" onClick={() => handleBorrar(d)}>
                          Quitar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Paginacion page={page} totalPages={result.totalPages} onCambiar={cambiarPagina} />
        </>
      )}
    </>
  );
}

export default DesignacionesPage;
