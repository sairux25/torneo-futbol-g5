import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useSesion } from '../sesion/SesionContext.jsx'
import EstadoCargando from '../componentes/EstadoCargando.jsx'
import './Login.css'

export default function Login() {
  const { usuario, verificandoSesion, iniciarSesion } = useSesion()
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const [entrando, setEntrando] = useState(false)
  const [error, setError] = useState('')

  // Ruta a la que se vuelve después de entrar (la guarda RutaPrivada).
  const destino = ubicacion.state?.desde || '/'

  if (verificandoSesion) {
    return <EstadoCargando />
  }

  if (usuario) {
    return <Navigate to={destino} replace />
  }

  async function entrar() {
    setEntrando(true)
    setError('')
    try {
      await iniciarSesion()
      navegar(destino, { replace: true })
    } catch {
      setError('No se pudo iniciar sesión con Google. Intenta de nuevo.')
      setEntrando(false)
    }
  }

  return (
    <section className="contenedor login">
      <div className="tarjeta login__tarjeta">
        <h1>Iniciar sesión</h1>
        <p>Entra con tu cuenta de Google para crear y editar registros.</p>
        {error && (
          <p className="mensaje-error" role="alert">
            {error}
          </p>
        )}
        <button type="button" onClick={entrar} disabled={entrando}>
          {entrando ? 'Entrando…' : 'Entrar con Google'}
        </button>
      </div>
    </section>
  )
}
