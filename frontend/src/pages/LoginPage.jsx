import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login as loginService } from '../services/auth.service';
import './LoginPage.scss';

function LoginPage() {
  const { token, login } = useAuth();
  const navigate = useNavigate();

  // Un solo estado para todo el formulario (clase 29)
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Si ya hay sesión, el login no tiene sentido: al panel
  if (token) {
    return <Navigate to="/designaciones" replace />;
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // que el formulario no recargue la página
    setError('');
    setEnviando(true);
    try {
      const data = await loginService(form);
      login(data.token, data.admin);
      navigate('/designaciones');
    } catch (err) {
      // 400: el backend manda la lista de errores; 401: "Email o contraseña incorrectos"
      const respuesta = err.response?.data;
      setError(respuesta?.errors?.[0]?.msg || respuesta?.msg || 'No se pudo conectar con el servidor');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="login">
      <form className="login__tarjeta" onSubmit={handleSubmit}>
        <div className="login__marca">
          <svg className="login__logo" viewBox="0 0 32 32" aria-hidden="true">
            <rect x="3" y="6" width="15" height="21" rx="3" fill="#1E7A4F" transform="rotate(-10 10 16)" />
            <rect x="13" y="4" width="15" height="21" rx="3" fill="#F2C230" transform="rotate(8 20 14)" />
          </svg>
          <h1 className="login__titulo">Club Referee</h1>
        </div>
        <p className="login__subtitulo">Accede al panel de coordinación</p>

        <label className="login__campo">
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} autoComplete="username" required />
        </label>

        <label className="login__campo">
          Contraseña
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />
        </label>

        {error && <p className="login__error" role="alert">{error}</p>}

        <button className="login__boton" type="submit" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}

export default LoginPage;
