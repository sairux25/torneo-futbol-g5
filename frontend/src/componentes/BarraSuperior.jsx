import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSesion } from '../sesion/SesionContext.jsx'
import './BarraSuperior.css'

export default function BarraSuperior() {
  const { usuario, verificandoSesion, iniciarSesion, cerrarSesion } = useSesion()
  const [enviando, setEnviando] = useState(false)

  async function entrar() {
    setEnviando(true)
    try {
      await iniciarSesion()
    } catch {
      // Si el usuario cierra la ventana de Google no pasa nada.
    } finally {
      setEnviando(false)
    }
  }

  async function salir() {
    setEnviando(true)
    try {
      await cerrarSesion()
    } finally {
      setEnviando(false)
    }
  }

  return (
    <header className="barra-superior">
      <div className="barra-superior__contenido">
        <Link to="/" className="barra-superior__marca">
          Torneo G5
        </Link>
        <nav className="barra-superior__nav">
          <Link to="/">Jugadores</Link>
        </nav>
        <div className="barra-superior__sesion">
          {verificandoSesion ? null : usuario ? (
            <>
              {usuario.photoURL && (
                <img
                  className="barra-superior__foto"
                  src={usuario.photoURL}
                  alt=""
                  referrerPolicy="no-referrer"
                />
              )}
              <span className="barra-superior__nombre">{usuario.displayName}</span>
              <button type="button" className="barra-superior__boton" onClick={salir} disabled={enviando}>
                Salir
              </button>
            </>
          ) : (
            <button type="button" className="barra-superior__boton" onClick={entrar} disabled={enviando}>
              Entrar con Google
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
