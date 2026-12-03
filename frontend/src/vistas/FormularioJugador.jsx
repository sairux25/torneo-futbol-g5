import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { llamarApi } from '../servicios/api.js'
import { useSesion } from '../sesion/SesionContext.jsx'
import EstadoCargando from '../componentes/EstadoCargando.jsx'
import EstadoError from '../componentes/EstadoError.jsx'
import EstadoVacio from '../componentes/EstadoVacio.jsx'
import EstadoSinPermiso from '../componentes/EstadoSinPermiso.jsx'
import './FormularioJugador.css'

const POSICIONES = [
  { valor: 'portero', texto: 'Portero' },
  { valor: 'defensa', texto: 'Defensa' },
  { valor: 'medio', texto: 'Medio' },
  { valor: 'delantero', texto: 'Delantero' },
]

const CAMPOS = ['nombre', 'numero', 'posicion', 'equipo']

const VACIO = { nombre: '', numero: '', posicion: '', equipo: '' }

// /api/equipos/ viene paginado: se piden todas las páginas para que el select tenga todos los equipos.
async function cargarTodosLosEquipos() {
  const equipos = []
  let pagina = 1
  while (true) {
    const respuesta = await llamarApi(`/api/equipos/?page=${pagina}`)
    if (!respuesta.ok) return respuesta
    equipos.push(...respuesta.datos.results)
    if (!respuesta.datos.next) return { ok: true, datos: equipos }
    pagina += 1
  }
}

// Convierte un valor de error de la API (lista o texto) en un solo texto.
function aTexto(valor) {
  return Array.isArray(valor) ? valor.join(' ') : String(valor)
}

// La misma vista sirve para /jugadores/nuevo (POST) y /jugadores/:id/editar (PATCH).
export default function FormularioJugador() {
  const { id } = useParams()
  const editando = id !== undefined
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const { miId } = useSesion()

  const [valores, setValores] = useState(VACIO)
  const [equipos, setEquipos] = useState([])
  const [creadoPor, setCreadoPor] = useState(null)

  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState(null) // { status, mensaje }
  const [intento, setIntento] = useState(0) // cambia para volver a cargar

  const [enviando, setEnviando] = useState(false)
  const [erroresCampo, setErroresCampo] = useState({}) // { numero: "..." }
  const [erroresGenerales, setErroresGenerales] = useState([])
  const [sinPermiso, setSinPermiso] = useState(false) // 403 al guardar
  const [sesionVencida, setSesionVencida] = useState(false) // 401 al guardar

  useEffect(() => {
    let cancelado = false

    async function cargar() {
      setCargando(true)
      setErrorCarga(null)

      const respuestaEquipos = await cargarTodosLosEquipos()
      if (cancelado) return
      if (!respuestaEquipos.ok) {
        setErrorCarga({ status: respuestaEquipos.status, mensaje: 'No se pudieron cargar los equipos.' })
        setCargando(false)
        return
      }
      setEquipos(respuestaEquipos.datos)

      if (editando) {
        const respuestaJugador = await llamarApi(`/api/jugadores/${id}/`)
        if (cancelado) return
        if (!respuestaJugador.ok) {
          const mensaje =
            respuestaJugador.status === 404 ? 'Jugador no encontrado.' : 'No se pudo cargar el jugador.'
          setErrorCarga({ status: respuestaJugador.status, mensaje })
          setCargando(false)
          return
        }
        const jugador = respuestaJugador.datos
        setValores({
          nombre: jugador.nombre,
          numero: String(jugador.numero),
          posicion: jugador.posicion,
          equipo: String(jugador.equipo),
        })
        setCreadoPor(jugador.creado_por)
      } else {
        setValores(VACIO)
        setCreadoPor(null)
      }

      setCargando(false)
    }

    cargar()
    return () => {
      cancelado = true
    }
  }, [id, editando, intento])

  function cambiar(evento) {
    const { name, value } = evento.target
    setValores((anteriores) => ({ ...anteriores, [name]: value }))
  }

  async function guardar(evento) {
    evento.preventDefault()
    setEnviando(true)
    setErroresCampo({})
    setErroresGenerales([])
    setSesionVencida(false)

    const ruta = editando ? `/api/jugadores/${id}/` : '/api/jugadores/'
    const metodo = editando ? 'PATCH' : 'POST'
    // Si posición o equipo quedan en "Elige…", no se mandan: así la API responde "Este campo es requerido."
    const cuerpo = { ...valores }
    if (cuerpo.posicion === '') delete cuerpo.posicion
    if (cuerpo.equipo === '') delete cuerpo.equipo
    const respuesta = await llamarApi(ruta, { metodo, cuerpo })

    if (respuesta.ok) {
      navegar(`/jugadores/${respuesta.datos.id}`)
      return
    }

    setEnviando(false)

    if (respuesta.status === 400 && respuesta.datos) {
      const porCampo = {}
      const generales = []
      for (const [clave, valor] of Object.entries(respuesta.datos)) {
        if (CAMPOS.includes(clave)) porCampo[clave] = aTexto(valor)
        else generales.push(aTexto(valor)) // non_field_errors, detail u otro campo
      }
      setErroresCampo(porCampo)
      setErroresGenerales(generales)
    } else if (respuesta.status === 401) {
      setSesionVencida(true)
    } else if (respuesta.status === 403) {
      setSinPermiso(true)
    } else if (respuesta.status === 0) {
      setErroresGenerales(['No se pudo conectar con el servidor. Intenta de nuevo.'])
    } else {
      const detalle = respuesta.datos?.detail
      setErroresGenerales([detalle ? aTexto(detalle) : 'No se pudo guardar el jugador.'])
    }
  }

  const titulo = editando ? 'Editar jugador' : 'Nuevo jugador'
  const rutaCancelar = editando ? `/jugadores/${id}` : '/'

  if (cargando) {
    return (
      <section className="contenedor">
        <h1>{titulo}</h1>
        <EstadoCargando />
      </section>
    )
  }

  if (errorCarga) {
    return (
      <section className="contenedor">
        <h1>{titulo}</h1>
        <EstadoError
          mensaje={errorCarga.mensaje}
          alReintentar={errorCarga.status === 404 ? undefined : () => setIntento((n) => n + 1)}
        />
      </section>
    )
  }

  // El botón de editar ya se esconde en el detalle, pero si alguien entra por la URL se avisa aquí.
  // La regla la cumple la API (403); esto es solo comodidad.
  const noEsMio = editando && miId !== null && creadoPor !== null && creadoPor !== miId
  if (sinPermiso || noEsMio) {
    return (
      <section className="contenedor">
        <h1>{titulo}</h1>
        <EstadoSinPermiso status={403} />
      </section>
    )
  }

  if (equipos.length === 0) {
    return (
      <section className="contenedor">
        <h1>{titulo}</h1>
        <EstadoVacio mensaje="Todavía no hay equipos. Primero crea un equipo." />
      </section>
    )
  }

  // Devuelve las props de accesibilidad y la clase para un campo según tenga error o no.
  function propsCampo(nombre) {
    const error = erroresCampo[nombre]
    return {
      clase: error ? 'campo campo-error' : 'campo',
      control: {
        id: `campo-${nombre}`,
        name: nombre,
        value: valores[nombre],
        onChange: cambiar,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? `error-${nombre}` : undefined,
      },
      mensaje: error ? (
        <p id={`error-${nombre}`} className="mensaje-error">
          {error}
        </p>
      ) : null,
    }
  }

  const nombre = propsCampo('nombre')
  const numero = propsCampo('numero')
  const posicion = propsCampo('posicion')
  const equipo = propsCampo('equipo')

  return (
    <section className="contenedor">
      <h1>{titulo}</h1>

      <form className="formulario-jugador tarjeta" onSubmit={guardar} noValidate>
        {sesionVencida && (
          <div className="formulario-jugador__aviso" role="alert">
            <p>Tu sesión venció.</p>
            <Link to="/login" state={{ desde: ubicacion.pathname }}>
              Iniciar sesión de nuevo
            </Link>
          </div>
        )}

        {erroresGenerales.length > 0 && (
          <div className="formulario-jugador__aviso" role="alert">
            {erroresGenerales.map((mensaje) => (
              <p key={mensaje}>{mensaje}</p>
            ))}
          </div>
        )}

        <div className={nombre.clase}>
          <label htmlFor="campo-nombre">Nombre</label>
          <input type="text" {...nombre.control} />
          {nombre.mensaje}
        </div>

        <div className={numero.clase}>
          <label htmlFor="campo-numero">Número</label>
          {/* Sin min/max: el rango lo valida la API y su mensaje se muestra aquí. */}
          <input type="number" inputMode="numeric" {...numero.control} />
          {numero.mensaje}
        </div>

        <div className={posicion.clase}>
          <label htmlFor="campo-posicion">Posición</label>
          <select {...posicion.control}>
            <option value="">Elige…</option>
            {POSICIONES.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.texto}
              </option>
            ))}
          </select>
          {posicion.mensaje}
        </div>

        <div className={equipo.clase}>
          <label htmlFor="campo-equipo">Equipo</label>
          <select {...equipo.control}>
            <option value="">Elige…</option>
            {equipos.map((opcion) => (
              <option key={opcion.id} value={String(opcion.id)}>
                {opcion.nombre}
              </option>
            ))}
          </select>
          {equipo.mensaje}
        </div>

        <div className="formulario-jugador__acciones">
          <button type="submit" disabled={enviando}>
            {enviando ? 'Guardando…' : 'Guardar'}
          </button>
          <Link to={rutaCancelar} className="boton boton-secundario">
            Cancelar
          </Link>
        </div>
      </form>
    </section>
  )
}
