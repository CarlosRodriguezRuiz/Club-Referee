import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader/PageHeader';
import Paginacion from '../components/Paginacion/Paginacion';
import EstadoChip from '../components/EstadoChip/EstadoChip';
import { useFetch } from '../hooks/useFetch';
import { getArbitros, deleteArbitro } from '../services/arbitros.service';
import { mensajeError } from '../utils/errores';

function ArbitrosPage() {
  // La página va en la URL (/arbitros?page=2): sobrevive a un F5 y al botón atrás
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page')) || 1;

  const { loading, result, error, recargar } = useFetch(() => getArbitros(page), [page]);
  const [aviso, setAviso] = useState(null); // { tipo: 'exito' | 'error', texto }

  const cambiarPagina = (nueva) => setSearchParams({ page: nueva });

  const handleBorrar = async (arbitro) => {
    if (!window.confirm(`¿Borrar a ${arbitro.nombre} ${arbitro.apellidos}?`)) return;

    try {
      const data = await deleteArbitro(arbitro.id_arbitro);
      setAviso({ tipo: 'exito', texto: data.msg });
      // Si era el último de la página, volvemos a la anterior para no ver una página vacía
      if (result.arbitros.length === 1 && page > 1) {
        cambiarPagina(page - 1);
      } else {
        recargar();
      }
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeError(err) }); // p. ej. 409: tiene designaciones
    }
  };

  return (
    <>
      <PageHeader titulo="Árbitros" subtitulo={result ? `${result.total} ${result.total === 1 ? 'árbitro' : 'árbitros'} en la plantilla` : 'Plantilla de árbitros'}>
        <Link className="boton" to="/arbitros/nuevo">
          + Nuevo árbitro
        </Link>
      </PageHeader>

      {aviso && <p className={`aviso aviso--${aviso.tipo}`}>{aviso.texto}</p>}
      {error && <p className="aviso aviso--error">{error}</p>}
      {loading && !result && <p className="aviso">Cargando árbitros…</p>}

      {result && result.arbitros.length === 0 && <p className="aviso">Todavía no hay árbitros.</p>}

      {result && result.arbitros.length > 0 && (
        <>
          <div className="tabla">
            <table>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Teléfono</th>
                  <th>Municipio</th>
                  <th>Coche</th>
                  <th>Estado</th>
                  <th>
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.arbitros.map((arbitro) => (
                  <tr key={arbitro.id_arbitro} className={arbitro.activo ? '' : 'tabla__fila--inactiva'}>
                    <td>
                      <Link to={`/arbitros/${arbitro.id_arbitro}`}>
                        {arbitro.apellidos}, {arbitro.nombre}
                      </Link>
                    </td>
                    <td>{arbitro.telefono}</td>
                    <td>{arbitro.municipio || '—'}</td>
                    <td>{arbitro.tiene_coche ? 'Sí' : 'No'}</td>
                    <td>
                      <EstadoChip estado={arbitro.activo ? 'activo' : 'inactivo'} />
                    </td>
                    <td>
                      <div className="tabla__acciones">
                        <Link className="boton boton--secundario boton--pequeno" to={`/arbitros/${arbitro.id_arbitro}/editar`}>
                          Editar
                        </Link>
                        <button className="boton boton--peligro boton--pequeno" onClick={() => handleBorrar(arbitro)}>
                          Borrar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Paginacion page={page} totalPages={result.totalPages} onCambiar={cambiarPagina} />
        </>
      )}
    </>
  );
}

export default ArbitrosPage;
