import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader/PageHeader';
import { useFetch } from '../hooks/useFetch';
import { getCompeticiones, deleteCompeticion } from '../services/competiciones.service';
import { mensajeError } from '../utils/errores';
import './CompeticionesPage.scss';

function CompeticionesPage() {
  const { loading, result: competiciones, error, recargar } = useFetch(getCompeticiones, []);
  const [aviso, setAviso] = useState(null);

  const handleBorrar = async (competicion) => {
    const nombre = competicion.nombre || 'esta competición';
    // En la BBDD es ON DELETE CASCADE: avisamos de todo lo que se va con ella
    if (!window.confirm(`¿Borrar ${nombre}? Se borrarán también sus sedes, turnos y designaciones.`)) return;

    try {
      const data = await deleteCompeticion(competicion.id_competicion);
      setAviso({ tipo: 'exito', texto: data.msg });
      recargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeError(err) });
    }
  };

  return (
    <>
      <PageHeader titulo="Competiciones" subtitulo="Ligas y torneos con sus sedes">
        <Link className="boton" to="/competiciones/nueva">
          + Nueva competición
        </Link>
      </PageHeader>

      {aviso && <p className={`aviso aviso--${aviso.tipo}`}>{aviso.texto}</p>}
      {error && <p className="aviso aviso--error">{error}</p>}
      {loading && !competiciones && <p className="aviso">Cargando competiciones…</p>}
      {competiciones && competiciones.length === 0 && <p className="aviso">Todavía no hay competiciones.</p>}

      {competiciones && competiciones.length > 0 && (
        <ul className="competiciones">
          {competiciones.map((c) => (
            <li key={c.id_competicion} className="competiciones__item tarjeta">
              <span className={`competiciones__tipo competiciones__tipo--${c.tipo}`}>{c.tipo}</span>
              <h2 className="competiciones__nombre">
                <Link to={`/competiciones/${c.id_competicion}`}>{c.nombre || 'Competición sin nombre'}</Link>
              </h2>
              <p className="competiciones__temporada">Temporada {c.temporada || '—'}</p>

              <div className="competiciones__acciones">
                <Link className="boton boton--pequeno" to={`/competiciones/${c.id_competicion}`}>
                  Sedes y turnos
                </Link>
                <Link className="boton boton--secundario boton--pequeno" to={`/competiciones/${c.id_competicion}/editar`}>
                  Editar
                </Link>
                <button className="boton boton--peligro boton--pequeno" onClick={() => handleBorrar(c)}>
                  Borrar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default CompeticionesPage;
