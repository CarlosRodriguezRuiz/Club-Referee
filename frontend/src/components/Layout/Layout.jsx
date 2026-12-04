import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Layout.scss';

// Secciones del menú: [ruta, texto]
const SECCIONES = [
  ['/designaciones', 'Designaciones'],
  ['/arbitros', 'Árbitros'],
  ['/competiciones', 'Competiciones'],
];

/**
 * Estructura común del panel: barra lateral con el menú y, a la derecha,
 * la página de la ruta actual (<Outlet />).
 * En móvil la barra lateral pasa a ser una barra superior.
 */
function Layout() {
  const { admin, logout } = useAuth();

  return (
    <div className="layout">
      <aside className="layout__lateral">
        <div className="layout__marca">
          {/* Logo del mock: dos tarjetas, verde y amarilla */}
          <svg className="layout__logo" viewBox="0 0 32 32" aria-hidden="true">
            <rect x="3" y="6" width="15" height="21" rx="3" fill="#1E7A4F" transform="rotate(-10 10 16)" />
            <rect x="13" y="4" width="15" height="21" rx="3" fill="#F2C230" transform="rotate(8 20 14)" />
          </svg>
          <div>
            <b>Club Referee</b>
            <small>Panel de coordinación</small>
          </div>
        </div>

        <nav className="layout__nav" aria-label="Secciones">
          {SECCIONES.map(([ruta, texto]) => (
            <NavLink
              key={ruta}
              to={ruta}
              className={({ isActive }) => `layout__enlace ${isActive ? 'layout__enlace--activo' : ''}`}
            >
              {texto}
            </NavLink>
          ))}
        </nav>

        <div className="layout__sesion">
          <span className="layout__admin">{admin?.nombre}</span>
          <button className="layout__salir" type="button" onClick={logout}>
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="layout__contenido">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
