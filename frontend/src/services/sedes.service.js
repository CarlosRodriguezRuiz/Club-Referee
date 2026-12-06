import api from './api';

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
