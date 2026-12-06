import { useState } from 'react';
import TurnoForm from '../TurnoForm/TurnoForm';
import { useFetch } from '../../hooks/useFetch';
import { getTurnosDeSede, deleteTurno } from '../../services/turnos.service';
import { deleteSede } from '../../services/sedes.service';
import { formatearFecha, formatearHora } from '../../utils/fechas';
import { mensajeError } from '../../utils/errores';
import './SedeCard.scss';

/**
 * Una sede con sus turnos. Cada tarjeta pide SUS turnos con su propio useFetch,
 * así al añadir o borrar un turno solo se recarga esta tarjeta.
 * onBorrada avisa al padre para que quite la sede de la lista.
 */
function SedeCard({ sede, onBorrada }) {
  const { loading, result: turnos, error, recargar } = useFetch(() => getTurnosDeSede(sede.id_sede), [sede.id_sede]);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [aviso, setAviso] = useState('');

  const handleTurnoCreado = () => {
    setMostrarForm(false);
    recargar();
  };

  const handleBorrarTurno = async (turno) => {
    if (!window.confirm('¿Borrar este turno? Se borrarán también sus designaciones.')) return;
    try {
      await deleteTurno(turno.id_turno);
      recargar();
    } catch (err) {
      setAviso(mensajeError(err));
    }
  };

  const handleBorrarSede = async () => {
    if (!window.confirm(`¿Borrar ${sede.nombre}? Se borrarán también sus turnos y designaciones.`)) return;
    try {
      await deleteSede(sede.id_sede);
      onBorrada();
    } catch (err) {
      setAviso(mensajeError(err));
    }
  };

  return (
    <article className="sede tarjeta">
      <header className="sede__cabecera">
        <div>
          <h3 className="sede__nombre">{sede.nombre}</h3>
          <p className="sede__info">
            {[sede.municipio, sede.direccion, sede.num_campos && `${sede.num_campos} ${sede.num_campos === 1 ? 'campo' : 'campos'}`]
              .filter(Boolean)
              .join(' · ') ||
              'Sin datos de ubicación'}
          </p>
        </div>
        <button className="boton boton--peligro boton--pequeno" onClick={handleBorrarSede}>
          Borrar sede
        </button>
      </header>

      {aviso && <p className="aviso aviso--error">{aviso}</p>}
      {error && <p className="aviso aviso--error">{error}</p>}
      {loading && !turnos && <p className="sede__vacio">Cargando turnos…</p>}
      {turnos && turnos.length === 0 && <p className="sede__vacio">Sin turnos todavía.</p>}

      {turnos && turnos.length > 0 && (
        <ul className="sede__turnos">
          {turnos.map((t) => (
            <li key={t.id_turno} className="sede__turno">
              <span className="sede__fecha">{formatearFecha(t.inicio)}</span>
              <span>
                {formatearHora(t.inicio)} – {formatearHora(t.fin)}
              </span>
              <span className="sede__extra">
                {[t.campo, t.n_partidos && `${t.n_partidos} partidos`].filter(Boolean).join(' · ')}
              </span>
              <button
                className="boton boton--peligro boton--pequeno"
                onClick={() => handleBorrarTurno(t)}
                aria-label="Borrar turno"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Renderizado condicional: el botón o el formulario */}
      {mostrarForm ? (
        <TurnoForm idSede={sede.id_sede} onCreado={handleTurnoCreado} onCancelar={() => setMostrarForm(false)} />
      ) : (
        <button className="boton boton--secundario boton--pequeno sede__anadir" onClick={() => setMostrarForm(true)}>
          + Turno
        </button>
      )}
    </article>
  );
}

export default SedeCard;
