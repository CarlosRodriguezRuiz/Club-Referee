import api from './api';

/** GET /sedes → todas las sedes (para poner nombre a los turnos en el formulario de designación) */
export const getSedes = async () => {
  const { data } = await api.get('/sedes');
  return data;
};

/** POST /sedes → { msg, sede }. Necesita nombre e id_competicion. */
export const createSede = async (sede) => {
  const { data } = await api.post('/sedes', sede);
  return data;
};

/** DELETE /sedes/:id → borra también sus turnos y designaciones */
export const deleteSede = async (id) => {
  const { data } = await api.delete(`/sedes/${id}`);
  return data;
};
