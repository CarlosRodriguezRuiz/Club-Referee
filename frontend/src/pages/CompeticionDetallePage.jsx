import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader/PageHeader';
import SedeCard from '../components/SedeCard/SedeCard';
import SedeForm from '../components/SedeForm/SedeForm';
import { useFetch } from '../hooks/useFetch';
import { getCompeticionConSedes } from '../services/competiciones.service';
import './CompeticionDetallePage.scss';

/** Detalle de una competición: sus sedes (vista con JOIN) y, dentro de cada sede, sus turnos. */
function CompeticionDetallePage() {
  const { id } = useParams();
  const { loading, result: competicion, error, recargar } = useFetch(() => getCompeticionConSedes(id), [id]);
  const [mostrarForm, setMostrarForm] = useState(false);

  const handleSedeCreada = () => {
    setMostrarForm(false);
    recargar();
  };

  if (loading && !competicion) return <p className="aviso">Cargando competición…</p>;

  if (error) {
    return (
      <>
        <p className="aviso aviso--error">{error}</p>
        <Link to="/competiciones">← Volver a competiciones</Link>
      </>
    );
  }

  return (
    <>
      <Link className="enlace-volver" to="/competiciones">
        ← Competiciones
      </Link>

      <PageHeader
        titulo={competicion.nombre || 'Competición sin nombre'}
        subtitulo={`${competicion.tipo === 'torneo' ? 'Torneo' : 'Liga'} · Temporada ${competicion.temporada || '—'} · ${competicion.total_sedes} ${competicion.total_sedes === 1 ? 'sede' : 'sedes'}`}
      >
        <Link className="boton boton--secundario" to={`/competiciones/${id}/editar`}>
          Editar
        </Link>
        {!mostrarForm && (
          <button className="boton" onClick={() => setMostrarForm(true)}>
            + Sede
          </button>
        )}
      </PageHeader>

      <div className="sedes">
        {mostrarForm && (
          <SedeForm idCompeticion={competicion.id_competicion} onCreada={handleSedeCreada} onCancelar={() => setMostrarForm(false)} />
        )}

        {competicion.sedes.length === 0 && !mostrarForm && (
          <p className="aviso">Esta competición aún no tiene sedes. Pulsa «+ Sede» para añadir la primera.</p>
        )}

        {competicion.sedes.map((sede) => (
          <SedeCard key={sede.id_sede} sede={sede} onBorrada={recargar} />
        ))}
      </div>
    </>
  );
}

export default CompeticionDetallePage;
