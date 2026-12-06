import api from './api';

/** GET /turnos → todos los turnos, ordenados por inicio */
export const getTurnos = async () => {
  const { data } = await api.get('/turnos');
  return data;
};

/** GET /turnos?sede=:id → array con los turnos de esa sede, ordenados por inicio */
export const getTurnosDeSede = async (idSede) => {
  const { data } = await api.get('/turnos', { params: { sede: idSede } });
  return data;
};

/** POST /turnos → { msg, turno }. Necesita inicio, fin e id_sede. */
export const createTurno = async (turno) => {
  const { data } = await api.post('/turnos', turno);
  return data;
};

/** DELETE /turnos/:id → borra también sus designaciones */
export const deleteTurno = async (id) => {
  const { data } = await api.delete(`/turnos/${id}`);
  return data;
};
