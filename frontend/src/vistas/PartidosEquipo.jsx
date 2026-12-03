import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { llamarApi } from '../servicios/api.js'
import { useSesion } from '../sesion/SesionContext.jsx'
import EstadoCargando from '../componentes/EstadoCargando.jsx'
import EstadoError from '../componentes/EstadoError.jsx'
import EstadoVacio from '../componentes/EstadoVacio.jsx'
import './PartidosEquipo.css'

const TEXTO_ESTADO = { programado: 'Programado', jugado: 'Jugado' }

function formatearFecha(fechaIso) {
  return new Date(fechaIso).toLocaleString('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

// DRF puede mandar el error como lista (["..."]) o como texto ("...").
function comoTexto(valor) {
  return Array.isArray(valor) ? valor.join(' ') : String(valor)
}

// Convierte la respuesta fallida de registrar-resultado en mensajes para mostrar en la fila.
function mensajesDeError(status, datos) {
  if (status === 401) return ['Tu sesión venció. Vuelve a iniciar sesión para registrar el resultado.']
  if (status === 403) return ['Solo quien creó el partido puede registrar el resultado.']
  if (status === 0) return ['No hay conexión con el servidor.']

  if (status === 400 && datos) {
    const etiquetas = {
      goles_local: 'Goles local',
      goles_visitante: 'Goles visitante',
      estado: 'Estado',
    }
    const mensajes = Object.entries(datos).map(([campo, valor]) =>
      etiquetas[campo] ? `${etiquetas[campo]}: ${comoTexto(valor)}` : comoTexto(valor),
    )
    if (mensajes.length > 0) return mensajes
  }

  return ['No se pudo registrar el resultado.']
}

// Formulario corto dentro de la fila del partido. Solo se muestra al creador.
function FormularioResultado({ partido, alRegistrar }) {
  const [golesLocal, setGolesLocal] = useState('')
  const [golesVisitante, setGolesVisitante] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [errores, setErrores] = useState([])

  async function enviar(evento) {
    evento.preventDefault()
    setErrores([])
    setEnviando(true)

    // Los campos vacíos no se envían: así la API responde "Este campo es obligatorio.".
    const cuerpo = {}
    if (golesLocal !== '') cuerpo.goles_local = golesLocal
    if (golesVisitante !== '') cuerpo.goles_visitante = golesVisitante

    const { ok, status, datos } = await llamarApi(`/api/partidos/${partido.id}/registrar-resultado/`, {
      metodo: 'POST',
      cuerpo,
    })
    setEnviando(false)

    if (ok) {
      alRegistrar(datos)
    } else {
      setErrores(mensajesDeError(status, datos))
    }
  }

  const idLocal = `goles-local-${partido.id}`
  const idVisitante = `goles-visitante-${partido.id}`

  // noValidate: el navegador no bloquea valores como -1; la validación la hace la API.
  return (
    <form className="resultado" onSubmit={enviar} noValidate>
      <div className="resultado__campos">
        <div className="resultado__campo">
          <label htmlFor={idLocal}>Goles {partido.local_nombre}</label>
          <input
            id={idLocal}
            type="number"
            value={golesLocal}
            onChange={(e) => setGolesLocal(e.target.value)}
          />
        </div>
        <div className="resultado__campo">
          <label htmlFor={idVisitante}>Goles {partido.visitante_nombre}</label>
          <input
            id={idVisitante}
            type="number"
            value={golesVisitante}
            onChange={(e) => setGolesVisitante(e.target.value)}
          />
        </div>
        <button type="submit" disabled={enviando}>
          {enviando ? 'Guardando…' : 'Registrar'}
        </button>
      </div>

      {errores.length > 0 && (
        <div className="mensaje-error" role="alert">
          {errores.map((mensaje) => (
            <p key={mensaje}>{mensaje}</p>
          ))}
        </div>
      )}
    </form>
  )
}

export default function PartidosEquipo() {
  const { id } = useParams()
  const { miId } = useSesion()

  const [equipo, setEquipo] = useState(null)
  const [partidos, setPartidos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [noExiste, setNoExiste] = useState(false)
  const [error, setError] = useState('')

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    setNoExiste(false)

    const [respEquipo, respPartidos] = await Promise.all([
      llamarApi(`/api/equipos/${id}/`),
      llamarApi(`/api/equipos/${id}/partidos/`),
    ])

    if (respEquipo.status === 404 || respPartidos.status === 404) {
      setNoExiste(true)
    } else if (respEquipo.ok && respPartidos.ok) {
      setEquipo(respEquipo.datos)
      // Esta acción devuelve una lista simple, sin paginación.
      setPartidos(Array.isArray(respPartidos.datos) ? respPartidos.datos : [])
    } else if (respEquipo.status === 0 || respPartidos.status === 0) {
      setError('No se pudo conectar con el servidor.')
    } else {
      setError('No se pudieron cargar los partidos.')
    }
    setCargando(false)
  }, [id])

  useEffect(() => {
    cargar()
  }, [cargar])

  // Reemplaza en la lista el partido que devolvió la API (ya "jugado" y con marcador).
  function actualizarPartido(partidoActualizado) {
    setPartidos((anteriores) =>
      anteriores.map((p) => (p.id === partidoActualizado.id ? partidoActualizado : p)),
    )
  }

  if (cargando) {
    return (
      <section className="contenedor">
        <EstadoCargando texto="Cargando partidos…" />
      </section>
    )
  }

  if (noExiste) {
    return (
      <section className="contenedor">
        <h1>Equipo no encontrado</h1>
        <p>No existe un equipo con el id {id}.</p>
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

  return (
    <section className="contenedor">
      <Link to="/" className="partidos-volver">
        ‹ Volver a los jugadores
      </Link>
      <h1>Partidos de {equipo.nombre}</h1>

      {partidos.length === 0 ? (
        <EstadoVacio mensaje="Este equipo aún no tiene partidos." />
      ) : (
        <ul className="partidos-lista">
          {partidos.map((partido) => {
            const esMio = miId !== null && partido.creado_por === miId
            const jugado = partido.estado === 'jugado'

            return (
              <li key={partido.id} className="franja-partido partido">
                <div className="partido__cabecera">
                  <span className="etiqueta">{formatearFecha(partido.fecha)}</span>
                  <span className={`etiqueta-posicion estado-${partido.estado}`}>
                    {TEXTO_ESTADO[partido.estado] ?? partido.estado}
                  </span>
                </div>

                <p className="partido__equipos">
                  <span>{partido.local_nombre}</span>
                  {jugado ? (
                    <span className="partido__marcador">
                      {partido.goles_local} – {partido.goles_visitante}
                    </span>
                  ) : (
                    <span className="partido__vs">vs</span>
                  )}
                  <span>{partido.visitante_nombre}</span>
                </p>

                <p className="partido__estadio">{partido.estadio}</p>

                {!jugado &&
                  (esMio ? (
                    <FormularioResultado partido={partido} alRegistrar={actualizarPartido} />
                  ) : (
                    <p className="partido__aviso">Solo quien creó el partido puede registrar el resultado</p>
                  ))}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
