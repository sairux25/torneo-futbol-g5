import { Link } from 'react-router-dom'
import './Estados.css'

// 401: no hay sesión o está vencida. 403: hay sesión pero el registro es de otra persona.
export default function EstadoSinPermiso({ status }) {
  if (status === 401) {
    return (
      <div className="estado estado--error" role="alert">
        <p>Debes iniciar sesión.</p>
        <Link to="/login" className="boton">
          Ir a iniciar sesión
        </Link>
      </div>
    )
  }

  return (
    <div className="estado estado--error" role="alert">
      <p>Este registro no es tuyo.</p>
    </div>
  )
}
