import { useState } from 'react';
import { createSede } from '../../services/sedes.service';
import { mensajeError, erroresPorCampo } from '../../utils/errores';

const FORM_VACIO = { nombre: '', direccion: '', municipio: '', num_campos: '' };

/**
 * Formulario pequeño para añadir una sede dentro del detalle de la competición.
 * Avisa al padre con onCreada() para que recargue la lista.
 */
function SedeForm({ idCompeticion, onCreada, onCancelar }) {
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
      await createSede({
        ...form,
        // Un input vacío llega como '': el backend espera null o un número
        num_campos: form.num_campos === '' ? null : Number(form.num_campos),
        id_competicion: idCompeticion,
      });
      onCreada();
    } catch (err) {
      const porCampo = erroresPorCampo(err);
      setErrores(porCampo);
      if (Object.keys(porCampo).length === 0) setErrorGeneral(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className="formulario tarjeta" onSubmit={handleSubmit} noValidate>
      <h3>Nueva sede</h3>
      {errorGeneral && <p className="aviso aviso--error">{errorGeneral}</p>}

      <div className="formulario__fila">
        <label className={`formulario__campo ${errores.nombre ? 'formulario__campo--error' : ''}`}>
          Nombre *
          <input name="nombre" value={form.nombre} onChange={handleChange} placeholder="Polideportivo Municipal" />
          {errores.nombre && <span className="formulario__error">{errores.nombre}</span>}
        </label>
        <label className="formulario__campo">
          Municipio
          <input name="municipio" value={form.municipio} onChange={handleChange} />
        </label>
      </div>
      <div className="formulario__fila">
        <label className="formulario__campo">
          Dirección
          <input name="direccion" value={form.direccion} onChange={handleChange} />
        </label>
        <label className={`formulario__campo ${errores.num_campos ? 'formulario__campo--error' : ''}`}>
          Nº de campos
          <input type="number" min="1" name="num_campos" value={form.num_campos} onChange={handleChange} />
          {errores.num_campos && <span className="formulario__error">{errores.num_campos}</span>}
        </label>
      </div>

      <div className="formulario__botones">
        <button className="boton" type="submit" disabled={enviando}>
          {enviando ? 'Guardando…' : 'Añadir sede'}
        </button>
        <button className="boton boton--secundario" type="button" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

export default SedeForm;
