import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Si no hay sesión, redirige al login. Si la hay, pinta lo que envuelve.
 * En App.jsx envuelve al Layout, así que protege todas las rutas del panel a la vez.
 */
function RutaProtegida({ children }) {
  const { token } = useAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default RutaProtegida;
