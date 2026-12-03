import { Link } from 'react-router-dom'
import './BarraSuperior.css'

export default function BarraSuperior() {
  return (
    <header className="barra-superior">
      <div className="barra-superior__contenido">
        <Link to="/" className="barra-superior__marca">
          Torneo G5
        </Link>
        <nav className="barra-superior__nav">
          <Link to="/">Jugadores</Link>
        </nav>
        {/* Aquí va el botón de sesión (tarea F10) */}
        <div className="barra-superior__sesion"></div>
      </div>
    </header>
  )
}
