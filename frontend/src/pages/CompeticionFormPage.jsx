import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader/PageHeader';
import { getCompeticion, createCompeticion, updateCompeticion } from '../services/competiciones.service';
import { mensajeError, erroresPorCampo } from '../utils/errores';

const FORM_VACIO = { nombre: '', tipo: 'liga', temporada: '' };

/**
 * Mismo patrón que ArbitroFormPage:
 * /competiciones/nueva → crear (POST) · /competiciones/:id/editar → cargar y actualizar (PUT)
 */
function CompeticionFormPage() {
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(FORM_VACIO);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [cargando, setCargando] = useState(esEdicion);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!esEdicion) return;

    const cargar = async () => {
      try {
        const c = await getCompeticion(id);
        setForm({ nombre: c.nombre ?? '', tipo: c.tipo ?? 'liga', temporada: c.temporada ?? '' });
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
    try {
      const data = esEdicion ? await updateCompeticion(id, form) : await createCompeticion(form);
      navigate(`/competiciones/${data.competicion.id_competicion}`);
    } catch (err) {
      const porCampo = erroresPorCampo(err);
      setErrores(porCampo);
      setErrorGeneral(Object.keys(porCampo).length > 0 ? 'Revisa los campos marcados en rojo' : mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <PageHeader
        titulo={esEdicion ? 'Editar competición' : 'Nueva competición'}
        subtitulo="Después podrás añadirle sedes y turnos"
      />

      {errorGeneral && <p className="aviso aviso--error">{errorGeneral}</p>}

      {cargando ? (
        <p className="aviso">Cargando datos…</p>
      ) : (
        <form className="formulario tarjeta" onSubmit={handleSubmit} noValidate>
          <label className={`formulario__campo ${errores.nombre ? 'formulario__campo--error' : ''}`}>
            Nombre
            <input name="nombre" value={form.nombre} onChange={handleChange} placeholder="Liga Moralzarzal" />
            {errores.nombre && <span className="formulario__error">{errores.nombre}</span>}
          </label>

          <div className="formulario__fila">
            <label className={`formulario__campo ${errores.tipo ? 'formulario__campo--error' : ''}`}>
              Tipo
              <select name="tipo" value={form.tipo} onChange={handleChange}>
                <option value="liga">Liga</option>
                <option value="torneo">Torneo</option>
              </select>
              {errores.tipo && <span className="formulario__error">{errores.tipo}</span>}
            </label>

            <label className={`formulario__campo ${errores.temporada ? 'formulario__campo--error' : ''}`}>
              Temporada
              <input name="temporada" value={form.temporada} onChange={handleChange} placeholder="2026-2027" />
              {errores.temporada && <span className="formulario__error">{errores.temporada}</span>}
            </label>
          </div>

          <div className="formulario__botones">
            <button className="boton" type="submit" disabled={enviando}>
              {enviando ? 'Guardando…' : 'Guardar'}
            </button>
            <Link className="boton boton--secundario" to={esEdicion ? `/competiciones/${id}` : '/competiciones'}>
              Cancelar
            </Link>
          </div>
        </form>
      )}
    </>
  );
}

export default CompeticionFormPage;
