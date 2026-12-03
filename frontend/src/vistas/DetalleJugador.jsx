import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { llamarApi } from '../servicios/api.js'
import { useSesion } from '../sesion/SesionContext.jsx'
import EstadoCargando from '../componentes/EstadoCargando.jsx'
import EstadoError from '../componentes/EstadoError.jsx'
import { mensajeErrorBorrar, textoPosicion } from '../utilidades/jugadores.js'
import './DetalleJugador.css'

export default function DetalleJugador() {
  const { id } = useParams()
  const navegar = useNavigate()
  const { miId } = useSesion()

  const [jugador, setJugador] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [noExiste, setNoExiste] = useState(false)
  const [error, setError] = useState('')
  const [mensajeBorrar, setMensajeBorrar] = useState('')
  const [borrando, setBorrando] = useState(false)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    setNoExiste(false)
    const { ok, status, datos } = await llamarApi(`/api/jugadores/${id}/`)
    if (ok) {
      setJugador(datos)
    } else if (status === 404) {
      setNoExiste(true)
    } else {
      setError(status === 0 ? 'No se pudo conectar con el servidor.' : 'No se pudo cargar el jugador.')
    }
    setCargando(false)
  }, [id])

  useEffect(() => {
    cargar()
  }, [cargar])

  async function borrar() {
    if (!window.confirm(`¿Borrar a ${jugador.nombre}? Esta acción no se puede deshacer.`)) return
    setMensajeBorrar('')
    setBorrando(true)
    const { ok, status } = await llamarApi(`/api/jugadores/${id}/`, { metodo: 'DELETE' })
    setBorrando(false)
    if (ok) {
      navegar('/', { replace: true })
    } else {
      setMensajeBorrar(mensajeErrorBorrar(status))
    }
  }

  if (cargando) {
    return (
      <section className="contenedor">
        <EstadoCargando />
      </section>
    )
  }

  if (noExiste) {
    return (
      <section className="contenedor">
        <h1>Jugador no encontrado</h1>
        <p>No existe un jugador con el id {id}. Puede que lo hayan borrado.</p>
        <Link to="/" className="boton">
          Volver a los jugadores
        </Link>
      </section>
    )
  }

  if (error) {
    return (
      <section className="contenedor">
        <EstadoError mensaje={error} alReintentar={cargar} />
      </section>
    )
  }

  const esMio = miId !== null && jugador.creado_por === miId

  return (
    <section className="contenedor">
      <Link to="/" className="detalle-volver">
        ‹ Volver a los jugadores
      </Link>

      <div className="tarjeta detalle-jugador">
        <div className="detalle-jugador__titulo">
          <span className="camiseta">{jugador.numero}</span>
          <h1>{jugador.nombre}</h1>
        </div>

        <dl className="detalle-jugador__datos">
          <div>
            <dt className="etiqueta">Posición</dt>
            <dd>
              <span className={`etiqueta-posicion posicion-${jugador.posicion}`}>
                {textoPosicion(jugador.posicion)}
              </span>
            </dd>
          </div>
          <div>
            <dt className="etiqueta">Equipo</dt>
            <dd>{jugador.equipo_nombre}</dd>
          </div>
          <div>
            <dt className="etiqueta">Creado por</dt>
            <dd>{jugador.creado_por_nombre || '—'}</dd>
          </div>
        </dl>

        <Link to={`/equipos/${jugador.equipo}/partidos`}>Ver los partidos de {jugador.equipo_nombre}</Link>

        {mensajeBorrar && (
          <p className="mensaje-error" role="alert">
            {mensajeBorrar}
          </p>
        )}

        {esMio && (
          <div className="detalle-jugador__acciones">
            <Link to={`/jugadores/${jugador.id}/editar`} className="boton">
              Editar
            </Link>
            <button type="button" className="boton-secundario" onClick={borrar} disabled={borrando}>
              {borrando ? 'Borrando…' : 'Borrar'}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
