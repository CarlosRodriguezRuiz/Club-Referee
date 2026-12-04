import { createContext, useContext, useState } from 'react';
import { CLAVE_TOKEN, CLAVE_ADMIN } from '../services/api';

const AuthContext = createContext();

/**
 * Guarda la sesión del admin (token y datos) y la comparte con toda la app.
 * Se copia también en localStorage para que la sesión sobreviva a un F5.
 */
export function AuthProvider({ children }) {
  // El estado inicial se lee de localStorage (por si ya había sesión)
  const [token, setToken] = useState(() => localStorage.getItem(CLAVE_TOKEN));
  const [admin, setAdmin] = useState(() => JSON.parse(localStorage.getItem(CLAVE_ADMIN)));

  const login = (nuevoToken, datosAdmin) => {
    localStorage.setItem(CLAVE_TOKEN, nuevoToken);
    localStorage.setItem(CLAVE_ADMIN, JSON.stringify(datosAdmin)); // localStorage solo guarda texto
    setToken(nuevoToken);
    setAdmin(datosAdmin);
  };

  const logout = () => {
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_ADMIN);
    setToken(null);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ token, admin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Atajo para usar el contexto: const { admin, logout } = useAuth(); */
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
