import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import RutaProtegida from './components/RutaProtegida/RutaProtegida';
import LoginPage from './pages/LoginPage';
import DesignacionesPage from './pages/DesignacionesPage';
import DesignacionFormPage from './pages/DesignacionFormPage';
import ArbitrosPage from './pages/ArbitrosPage';
import ArbitroFormPage from './pages/ArbitroFormPage';
import ArbitroDetallePage from './pages/ArbitroDetallePage';
import CompeticionesPage from './pages/CompeticionesPage';
import CompeticionFormPage from './pages/CompeticionFormPage';
import CompeticionDetallePage from './pages/CompeticionDetallePage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <Routes>
      {/* Pública: fuera del Layout, sin barra lateral */}
      <Route path="/login" element={<LoginPage />} />

      {/* Panel: protegido. Las rutas hijas se pintan dentro del <Outlet /> del Layout */}
      <Route
        element={
          <RutaProtegida>
            <Layout />
          </RutaProtegida>
        }
      >
        <Route path="/" element={<Navigate to="/designaciones" />} />
        <Route path="designaciones" element={<DesignacionesPage />} />
        <Route path="designaciones/nueva" element={<DesignacionFormPage />} />
        <Route path="designaciones/:id/editar" element={<DesignacionFormPage />} />
        <Route path="arbitros" element={<ArbitrosPage />} />
        <Route path="arbitros/nuevo" element={<ArbitroFormPage />} />
        <Route path="arbitros/:id" element={<ArbitroDetallePage />} />
        <Route path="arbitros/:id/editar" element={<ArbitroFormPage />} />
        <Route path="competiciones" element={<CompeticionesPage />} />
        <Route path="competiciones/nueva" element={<CompeticionFormPage />} />
        <Route path="competiciones/:id" element={<CompeticionDetallePage />} />
        <Route path="competiciones/:id/editar" element={<CompeticionFormPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
