import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader/PageHeader';
import { getDesignacion, createDesignacion, updateDesignacion } from '../services/designaciones.service';
import { getTurnos } from '../services/turnos.service';
import { getSedes } from '../services/sedes.service';
import { getArbitros } from '../services/arbitros.service';
import { formatearFecha, formatearHora } from '../utils/fechas';
import { mensajeError, erroresPorCampo } from '../utils/errores';

const FORM_VACIO = { id_turno: '', id_arbitro: '', rol: 'Árbitro 1', hora_llegada: '' };

/**
 * /designaciones/nueva → crear (POST) · /designaciones/:id/editar → cargar y actualizar (PUT).
 * El estado no se toca aquí: se cambia desde la tabla con PATCH.
 */
function DesignacionFormPage() {
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(FORM_VACIO);
  const [opciones, setOpciones] = useState({ turnos: [], sedes: [], arbitros: [] });
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    const cargar = async () => {
      try {
        // Las peticiones no dependen unas de otras: se lanzan a la vez con Promise.all
        const [turnos, sedes, dataArbitros, designacion] = await Promise.all([
          getTurnos(),
          getSedes(),
          getArbitros(1, 100), // el máximo que permite el backend por página
          esEdicion ? getDesignacion(id) : null,
        ]);
        setOpciones({ turnos, sedes, arbitros: dataArbitros.arbitros });

        if (designacion) {
          setForm({
            id_turno: designacion.id_turno,
            id_arbitro: designacion.id_arbitro,
            rol: designacion.rol,
            hora_llegada: designacion.hora_llegada?.slice(0, 5) ?? '', // la BBDD da "09:30:00"; el input quiere "09:30"
          });
        }
      } catch (err) {
        setErrorGeneral(mensajeError(err));
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [id, esEdicion]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrores({});
    setErrorGeneral('');
    setEnviando(true);

    const datos = {
      id_turno: Number(form.id_turno) || null, // el <select> da texto: lo pasamos a número
      id_arbitro: Number(form.id_arbitro) || null,
      rol: form.rol,
      hora_llegada: form.hora_llegada || null, // vacío → null (la columna es de tipo time)
    };

    try {
      if (esEdicion) {
        await updateDesignacion(id, datos);
      } else {
        await createDesignacion(datos);
      }
      navigate('/designaciones');
    } catch (err) {
      const porCampo = erroresPorCampo(err);
      setErrores(porCampo);
      // 409: "el árbitro ya está en ese turno" o "ese rol ya está cubierto"
      setErrorGeneral(Object.keys(porCampo).length > 0 ? 'Revisa los campos marcados en rojo' : mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  // Nombre de cada sede por su id, para poner etiquetas legibles a los turnos
  const nombreSede = {};
  opciones.sedes.forEach((s) => {
    nombreSede[s.id_sede] = s.nombre;
  });

  const textoTurno = (t) =>
    `${formatearFecha(t.inicio)} · ${formatearHora(t.inicio)}–${formatearHora(t.fin)} · ${nombreSede[t.id_sede] ?? 'Sede ' + t.id_sede}${t.campo ? ' · ' + t.campo : ''}`;

  // Solo árbitros activos; en edición se mantiene el actual aunque ya esté inactivo
  const arbitrosDisponibles = opciones.arbitros.filter((a) => a.activo || a.id_arbitro === Number(form.id_arbitro));

  return (
    <>
      <PageHeader
        titulo={esEdicion ? 'Editar designación' : 'Nueva designación'}
        subtitulo="Elige el turno, el árbitro y su rol"
      />

      {errorGeneral && <p className="aviso aviso--error">{errorGeneral}</p>}

      {cargando ? (
        <p className="aviso">Cargando turnos y árbitros…</p>
      ) : (
        <form className="formulario tarjeta" onSubmit={handleSubmit} noValidate>
          <label className={`formulario__campo ${errores.id_turno ? 'formulario__campo--error' : ''}`}>
            Turno *
            <select name="id_turno" value={form.id_turno} onChange={handleChange}>
              <option value="">Elige un turno…</option>
              {opciones.turnos.map((t) => (
                <option key={t.id_turno} value={t.id_turno}>
                  {textoTurno(t)}
                </option>
              ))}
            </select>
            {errores.id_turno && <span className="formulario__error">{errores.id_turno}</span>}
          </label>

          <label className={`formulario__campo ${errores.id_arbitro ? 'formulario__campo--error' : ''}`}>
            Árbitro *
            <select name="id_arbitro" value={form.id_arbitro} onChange={handleChange}>
              <option value="">Elige un árbitro…</option>
              {arbitrosDisponibles.map((a) => (
                <option key={a.id_arbitro} value={a.id_arbitro}>
                  {a.apellidos}, {a.nombre}
                  {a.municipio ? ` (${a.municipio})` : ''}
                  {a.tiene_coche ? ' · coche' : ''}
                </option>
              ))}
            </select>
            {errores.id_arbitro && <span className="formulario__error">{errores.id_arbitro}</span>}
          </label>

          <div className="formulario__fila">
            <label className={`formulario__campo ${errores.rol ? 'formulario__campo--error' : ''}`}>
              Rol
              <select name="rol" value={form.rol} onChange={handleChange}>
                <option value="Árbitro 1">Árbitro 1</option>
                <option value="Árbitro 2">Árbitro 2</option>
              </select>
              {errores.rol && <span className="formulario__error">{errores.rol}</span>}
            </label>

            <label className={`formulario__campo ${errores.hora_llegada ? 'formulario__campo--error' : ''}`}>
              Hora de llegada
              <input type="time" name="hora_llegada" value={form.hora_llegada} onChange={handleChange} />
              {errores.hora_llegada && <span className="formulario__error">{errores.hora_llegada}</span>}
            </label>
          </div>

          <div className="formulario__botones">
            <button className="boton" type="submit" disabled={enviando}>
              {enviando ? 'Guardando…' : 'Guardar'}
            </button>
            <Link className="boton boton--secundario" to="/designaciones">
              Cancelar
            </Link>
          </div>
        </form>
      )}
    </>
  );
}

export default DesignacionFormPage;
