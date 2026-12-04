import api from './api';

/**
 * POST /auth/login
 * @param {{ email: string, password: string }} credenciales
 * @returns {Promise<{ msg: string, token: string, admin: { id_admin: number, nombre: string, email: string } }>}
 */
export const login = async (credenciales) => {
  const { data } = await api.post('/auth/login', credenciales);
  return data;
};
