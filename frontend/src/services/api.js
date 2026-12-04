import axios from 'axios';

// Claves de localStorage. Las usan este archivo y el AuthContext.
export const CLAVE_TOKEN = 'token';
export const CLAVE_ADMIN = 'admin';

/**
 * Instancia de axios con la URL base del backend (sale del .env de Vite).
 * Así en los servicios escribimos api.get('/arbitros') en vez de la URL completa.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

/**
 * Interceptor de petición: se ejecuta ANTES de que salga cada petición.
 * Si hay token guardado, añade el header Authorization: Bearer <token>.
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(CLAVE_TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Interceptor de respuesta: si el backend responde 401 (token caducado o no válido),
 * borramos la sesión y mandamos al login.
 * El propio login se excluye: allí un 401 significa "contraseña incorrecta".
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const esLogin = error.config?.url === '/auth/login';
    if (error.response?.status === 401 && !esLogin) {
      localStorage.removeItem(CLAVE_TOKEN);
      localStorage.removeItem(CLAVE_ADMIN);
      window.location.href = '/login';
    }
    return Promise.reject(error); // el error sigue llegando al catch de quien hizo la petición
  }
);

export default api;
