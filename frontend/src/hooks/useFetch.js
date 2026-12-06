import { useEffect, useState } from 'react';
import { mensajeError } from '../utils/errores';

/**
 * Custom hook para pedir datos al backend (clase 32).
 * @param {() => Promise<any>} peticion - función del servicio, p. ej. () => getArbitros(page)
 * @param {Array} dependencias - cuando cambian, se vuelve a pedir (como en useEffect)
 * @returns {{ loading: boolean, result: any, error: string|null, recargar: () => void }}
 */
export function useFetch(peticion, dependencias = []) {
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [recargas, setRecargas] = useState(0); // al sumarle 1, se repite la petición

  useEffect(() => {
    // Si el componente cambia de página antes de que llegue la respuesta,
    // ignoramos la respuesta vieja para que no pise a la nueva
    let cancelado = false;

    // useEffect no puede ser async: se crea la función async dentro y se llama (clase 30)
    const cargar = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await peticion();
        if (!cancelado) setResult(data);
      } catch (err) {
        if (!cancelado) setError(mensajeError(err));
      } finally {
        if (!cancelado) setLoading(false);
      }
    };

    cargar();

    return () => {
      cancelado = true; // función de limpieza: se ejecuta antes del siguiente efecto
    };
    // La petición cambia en cada render; lo que manda son las dependencias que nos pasan
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencias, recargas]);

  const recargar = () => setRecargas((n) => n + 1);

  return { loading, result, error, recargar };
}
