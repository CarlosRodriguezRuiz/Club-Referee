import { useState } from 'react';
import { createTurno } from '../../services/turnos.service';
import { mensajeError, erroresPorCampo } from '../../utils/errores';

const FORM_VACIO = { inicio: '', fin: '', campo: '', n_partidos: '' };

/**
 * Formulario pequeño para añadir un turno a una sede.
 * <input type="datetime-local"> devuelve "2026-12-13T09:00", el formato que pide el validador.
 */
function TurnoForm({ idSede, onCreado, onCancelar }) {
  const [form, setForm] = useState(FORM_VACIO);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrores({});
    setErrorGeneral('');
    setEnviando(true);
    try {
      await createTurno({
        ...form,
        n_partidos: form.n_partidos === '' ? null : Number(form.n_partidos),
        id_sede: idSede,
      });
      onCreado();
    } catch (err) {
      const porCampo = erroresPorCampo(err);
      setErrores(porCampo);
      if (Object.keys(porCampo).length === 0) setErrorGeneral(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  // Etiqueta + input + error, igual para los 4 campos
  const campo = (name, etiqueta, props = {}) => (
    <label className={`formulario__campo ${errores[name] ? 'formulario__campo--error' : ''}`}>
      {etiqueta}
      <input name={name} value={form[name]} onChange={handleChange} {...props} />
      {errores[name] && <span className="formulario__error">{errores[name]}</span>}
    </label>
  );

  return (
    <form className="formulario sede__form" onSubmit={handleSubmit} noValidate>
      {errorGeneral && <p className="aviso aviso--error">{errorGeneral}</p>}
      <div className="formulario__fila">
        {campo('inicio', 'Inicio *', { type: 'datetime-local' })}
        {campo('fin', 'Fin *', { type: 'datetime-local' })}
      </div>
      <div className="formulario__fila">
        {campo('campo', 'Campo', { placeholder: 'Campo 1' })}
        {campo('n_partidos', 'Nº de partidos', { type: 'number', min: 1 })}
      </div>
      <div className="formulario__botones">
        <button className="boton boton--pequeno" type="submit" disabled={enviando}>
          {enviando ? 'Guardando…' : 'Añadir turno'}
        </button>
        <button className="boton boton--secundario boton--pequeno" type="button" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

export default TurnoForm;
