import api from './api';

/** GET /competiciones → array de competiciones */
export const getCompeticiones = async () => {
  const { data } = await api.get('/competiciones');
  return data;
};

/** GET /competiciones/:id → la competición */
export const getCompeticion = async (id) => {
  const { data } = await api.get(`/competiciones/${id}`);
  return data;
};

/** GET /competiciones/:id/sedes → { id_competicion, nombre, tipo, temporada, total_sedes, sedes } */
export const getCompeticionConSedes = async (id) => {
  const { data } = await api.get(`/competiciones/${id}/sedes`);
  return data;
};

/** POST /competiciones → { msg, competicion } */
export const createCompeticion = async (competicion) => {
  const { data } = await api.post('/competiciones', competicion);
  return data;
};

/** PUT /competiciones/:id → { msg, competicion } */
export const updateCompeticion = async (id, competicion) => {
  const { data } = await api.put(`/competiciones/${id}`, competicion);
  return data;
};

/** DELETE /competiciones/:id → borra también sus sedes, turnos y designaciones (ON DELETE CASCADE) */
export const deleteCompeticion = async (id) => {
  const { data } = await api.delete(`/competiciones/${id}`);
  return data;
};
