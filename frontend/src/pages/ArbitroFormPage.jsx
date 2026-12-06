import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader/PageHeader';
import { getArbitro, createArbitro, updateArbitro } from '../services/arbitros.service';
import { mensajeError, erroresPorCampo } from '../utils/errores';

// Valores iniciales del formulario (y la lista de campos que se envían)
const FORM_VACIO = {
  nombre: '',
  apellidos: '',
  telefono: '',
  email: '',
  municipio: '',
  tiene_coche: false,
  activo: true,
};

/**
 * Un solo formulario para dos rutas:
 * - /arbitros/nuevo        → sin :id → crear (POST)
 * - /arbitros/:id/editar   → con :id → cargar los datos y actualizar (PUT)
 */
function ArbitroFormPage() {
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(FORM_VACIO);
  const [errores, setErrores] = useState({}); // { campo: mensaje } de los 400
  const [errorGeneral, setErrorGeneral] = useState('');
  const [cargando, setCargando] = useState(esEdicion);
  const [enviando, setEnviando] = useState(false);

  // En edición, rellenamos el formulario con los datos actuales
  useEffect(() => {
    if (!esEdicion) return;

    const cargar = async () => {
      try {
        const arbitro = await getArbitro(id);
        // Copiamos solo los campos del formulario; los null de la BBDD pasan a ''
        const datos = {};
        Object.keys(FORM_VACIO).forEach((campo) => {
          datos[campo] = arbitro[campo] ?? FORM_VACIO[campo];
        });
        setForm(datos);
      } catch (err) {
        setErrorGeneral(mensajeError(err));
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [id, esEdicion]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    // Los checkbox no tienen value útil: su valor es checked (true/false)
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrores({});
    setErrorGeneral('');
    setEnviando(true);
    try {
      const data = esEdicion ? await updateArbitro(id, form) : await createArbitro(form);
      navigate(`/arbitros/${data.arbitro.id_arbitro}`); // a su ficha
    } catch (err) {
      const porCampo = erroresPorCampo(err); // 400: un mensaje debajo de cada campo
      setErrores(porCampo);
      // Si hay errores por campo basta con señalarlos; si no (409, 500…), el mensaje del backend
      setErrorGeneral(Object.keys(porCampo).length > 0 ? 'Revisa los campos marcados en rojo' : mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  // Pinta un input de texto con su etiqueta y su error. Evita repetir el mismo bloque 5 veces.
  const campoTexto = (name, etiqueta, type = 'text', obligatorio = false) => (
    <label className={`formulario__campo ${errores[name] ? 'formulario__campo--error' : ''}`}>
      {etiqueta}
      {obligatorio && ' *'}
      <input type={type} name={name} value={form[name]} onChange={handleChange} required={obligatorio} />
      {errores[name] && <span className="formulario__error">{errores[name]}</span>}
    </label>
  );

  const volverA = esEdicion ? `/arbitros/${id}` : '/arbitros';

  return (
    <>
      <PageHeader
        titulo={esEdicion ? 'Editar árbitro' : 'Nuevo árbitro'}
        subtitulo={esEdicion ? 'Cambia los datos y guarda' : 'Los campos con * son obligatorios'}
      />

      {errorGeneral && <p className="aviso aviso--error">{errorGeneral}</p>}

      {cargando ? (
        <p className="aviso">Cargando datos…</p>
      ) : (
        <form className="formulario tarjeta" onSubmit={handleSubmit} noValidate>
          <div className="formulario__fila">
            {campoTexto('nombre', 'Nombre', 'text', true)}
            {campoTexto('apellidos', 'Apellidos', 'text', true)}
          </div>
          <div className="formulario__fila">
            {campoTexto('telefono', 'Teléfono', 'tel', true)}
            {campoTexto('email', 'Email', 'email')}
          </div>
          {campoTexto('municipio', 'Municipio')}

          <label className="formulario__check">
            <input type="checkbox" name="tiene_coche" checked={form.tiene_coche} onChange={handleChange} />
            Tiene coche
          </label>

          {/* Al crear, el backend lo pone activo por defecto */}
          {esEdicion && (
            <label className="formulario__check">
              <input type="checkbox" name="activo" checked={form.activo} onChange={handleChange} />
              Activo (desmárcalo si ya no arbitra)
            </label>
          )}

          <div className="formulario__botones">
            <button className="boton" type="submit" disabled={enviando}>
              {enviando ? 'Guardando…' : 'Guardar'}
            </button>
            <Link className="boton boton--secundario" to={volverA}>
              Cancelar
            </Link>
          </div>
        </form>
      )}
    </>
  );
}

export default ArbitroFormPage;
