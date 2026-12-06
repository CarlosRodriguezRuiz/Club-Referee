import api from './api';

/**
 * GET /designaciones/detalle → { page, limit, total, totalPages, designaciones }
 * Vista con JOIN de 5 tablas. Los filtros vacíos no se envían.
 * @param {{ fecha?: string, competicion?: string, estado?: string, page?: number }} filtros
 */
export const getDesignacionesDetalle = async (filtros) => {
  // Quitamos los filtros vacíos: el backend rechazaría "competicion=" (no es un entero)
  const params = Object.fromEntries(Object.entries(filtros).filter(([, valor]) => valor));
  const { data } = await api.get('/designaciones/detalle', { params });
  return data;
};

/** GET /designaciones/:id → la designación (con id_turno, id_arbitro, rol, hora_llegada…) */
export const getDesignacion = async (id) => {
  const { data } = await api.get(`/designaciones/${id}`);
  return data;
};

/** POST /designaciones → { msg, designacion }. 409 si el árbitro ya está en el turno o el rol está cubierto. */
export const createDesignacion = async (designacion) => {
  const { data } = await api.post('/designaciones', designacion);
  return data;
};

/** PUT /designaciones/:id → { msg, designacion } */
export const updateDesignacion = async (id, designacion) => {
  const { data } = await api.put(`/designaciones/${id}`, designacion);
  return data;
};

/**
 * PATCH /designaciones/:id/estado → { msg, designacion }
 * Si el estado es 'rechazada', el backend exige motivo_rechazo.
 */
export const cambiarEstado = async (id, estado, motivo_rechazo) => {
  const { data } = await api.patch(`/designaciones/${id}/estado`, { estado, motivo_rechazo });
  return data;
};

/** DELETE /designaciones/:id → { msg, designacion } */
export const deleteDesignacion = async (id) => {
  const { data } = await api.delete(`/designaciones/${id}`);
  return data;
};
