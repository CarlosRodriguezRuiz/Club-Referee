import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader/PageHeader';

function NotFoundPage() {
  return (
    <>
      <PageHeader titulo="Página no encontrada" subtitulo="La dirección no existe." />
      <Link to="/designaciones">Volver a designaciones</Link>
    </>
  );
}

export default NotFoundPage;
