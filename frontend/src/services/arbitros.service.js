import api from './api';

/** GET /arbitros?page=&limit= → { page, limit, total, totalPages, arbitros } */
export const getArbitros = async (page = 1, limit = 10) => {
  const { data } = await api.get('/arbitros', { params: { page, limit } }); // axios monta el ?page=&limit=
  return data;
};

/** GET /arbitros/:id → el árbitro */
export const getArbitro = async (id) => {
  const { data } = await api.get(`/arbitros/${id}`);
  return data;
};

/** GET /arbitros/:id/designaciones → { arbitro, total, designaciones } */
export const getAgendaArbitro = async (id) => {
  const { data } = await api.get(`/arbitros/${id}/designaciones`);
  return data;
};

/** POST /arbitros → { msg, arbitro } */
export const createArbitro = async (arbitro) => {
  const { data } = await api.post('/arbitros', arbitro);
  return data;
};

/** PUT /arbitros/:id → { msg, arbitro } */
export const updateArbitro = async (id, arbitro) => {
  const { data } = await api.put(`/arbitros/${id}`, arbitro);
  return data;
};

/** DELETE /arbitros/:id → { msg, arbitro }. 409 si tiene designaciones. */
export const deleteArbitro = async (id) => {
  const { data } = await api.delete(`/arbitros/${id}`);
  return data;
};
