import { Navigate, useLocation } from 'react-router-dom'
import { useSesion } from '../sesion/SesionContext.jsx'
import EstadoCargando from './EstadoCargando.jsx'

// Mientras Firebase verifica, muestra cargando. Sin sesión, manda a /login recordando de dónde venía.
export default function RutaPrivada({ children }) {
  const { usuario, verificandoSesion } = useSesion()
  const ubicacion = useLocation()

  if (verificandoSesion) {
    return <EstadoCargando />
  }

  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />
  }

  return children
}
