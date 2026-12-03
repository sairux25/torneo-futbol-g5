import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { llamarApi } from '../servicios/api.js'
import { useSesion } from '../sesion/SesionContext.jsx'
import EstadoCargando from '../componentes/EstadoCargando.jsx'
import EstadoError from '../componentes/EstadoError.jsx'
import EstadoVacio from '../componentes/EstadoVacio.jsx'
import {
  POSICIONES,
  TAMANO_PAGINA,
  mensajeErrorBorrar,
  textoPosicion,
  traerTodosLosEquipos,
} from '../utilidades/jugadores.js'
import './ListaJugadores.css'

export default function ListaJugadores() {
  const { usuario, miId } = useSesion()

  // Los filtros viven en la URL (?search=&equipo=&posicion=&page=) para que un F5 los conserve.
  const [parametros, setParametros] = useSearchParams()
  const busqueda = parametros.get('search') ?? ''
  const equipo = parametros.get('equipo') ?? ''
  const posicion = parametros.get('posicion') ?? ''
  const pagina = Number(parametros.get('page') ?? '1')

  const [textoBusqueda, setTextoBusqueda] = useState(busqueda)
  const [equipos, setEquipos] = useState([])
  const [respuesta, setRespuesta] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensajeBorrar, setMensajeBorrar] = useState('')
  const [borrandoId, setBorrandoId] = useState(null)

  // Equipos para el select del filtro.
  useEffect(() => {
    traerTodosLosEquipos().then((lista) => setEquipos(lista ?? []))
  }, [])

  // Toda la búsqueda, el filtro y la paginación los resuelve la API con query params.
  const cargarJugadores = useCallback(async () => {
    setCargando(true)
    setError('')
    const query = new URLSearchParams()
    if (busqueda) query.set('search', busqueda)
    if (equipo) query.set('equipo', equipo)
    if (posicion) query.set('posicion', posicion)
    if (pagina > 1) query.set('page', String(pagina))
    const textoQuery = query.toString()

    const { ok, status, datos } = await llamarApi(`/api/jugadores/${textoQuery ? `?${textoQuery}` : ''}`)
    if (ok) {
      setRespuesta(datos)
    } else if (status === 404 && pagina > 1) {
      // La página ya no existe (por ejemplo, tras borrar): vuelve a la primera.
      cambiarParametro('page', '')
    } else {
      setError(status === 0 ? 'No se pudo conectar con el servidor.' : 'No se pudo cargar la lista de jugadores.')
    }
    setCargando(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busqueda, equipo, posicion, pagina])

  useEffect(() => {
    cargarJugadores()
  }, [cargarJugadores])

  function cambiarParametro(nombre, valor) {
    const nuevos = new URLSearchParams(parametros)
    if (valor) nuevos.set(nombre, valor)
    else nuevos.delete(nombre)
    // Cualquier cambio de filtro vuelve a la página 1.
    if (nombre !== 'page') nuevos.delete('page')
    setParametros(nuevos)
  }

  function buscar(evento) {
    evento.preventDefault()
    cambiarParametro('search', textoBusqueda.trim())
  }

  async function borrar(jugador) {
    if (!window.confirm(`¿Borrar a ${jugador.nombre}? Esta acción no se puede deshacer.`)) return
    setMensajeBorrar('')
    setBorrandoId(jugador.id)
    const { ok, status } = await llamarApi(`/api/jugadores/${jugador.id}/`, { metodo: 'DELETE' })
    setBorrandoId(null)
    if (ok) {
      cargarJugadores()
    } else {
      setMensajeBorrar(mensajeErrorBorrar(status))
    }
  }

  const totalPaginas = respuesta ? Math.max(1, Math.ceil(respuesta.count / TAMANO_PAGINA)) : 1

  return (
    <section className="contenedor">
      <div className="lista-encabezado">
        <h1>Jugadores</h1>
        {usuario && (
          <Link to="/jugadores/nuevo" className="boton">
            + Nuevo jugador
          </Link>
        )}
      </div>

      <form className="lista-filtros" onSubmit={buscar} role="search">
        <div className="campo">
          <label htmlFor="buscar-nombre">Buscar por nombre</label>
          <div className="lista-filtros__buscar">
            <input
              id="buscar-nombre"
              type="search"
              value={textoBusqueda}
              onChange={(e) => setTextoBusqueda(e.target.value)}
              placeholder="Ej. Juan"
            />
            <button type="submit">Buscar</button>
          </div>
        </div>
        <div className="campo">
          <label htmlFor="filtro-equipo">Equipo</label>
          <select id="filtro-equipo" value={equipo} onChange={(e) => cambiarParametro('equipo', e.target.value)}>
            <option value="">Todos</option>
            {equipos.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nombre}
              </option>
            ))}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="filtro-posicion">Posición</label>
          <select id="filtro-posicion" value={posicion} onChange={(e) => cambiarParametro('posicion', e.target.value)}>
            <option value="">Todas</option>
            {POSICIONES.map((p) => (
              <option key={p.valor} value={p.valor}>
                {p.texto}
              </option>
            ))}
          </select>
        </div>
      </form>

      {mensajeBorrar && (
        <p className="mensaje-error" role="alert">
          {mensajeBorrar}
        </p>
      )}

      {cargando ? (
        <EstadoCargando />
      ) : error ? (
        <EstadoError mensaje={error} alReintentar={cargarJugadores} />
      ) : respuesta.results.length === 0 ? (
        <EstadoVacio mensaje="No hay jugadores que coincidan con la búsqueda." />
      ) : (
        <>
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Nombre</th>
                  <th>Posición</th>
                  <th>Equipo</th>
                  <th>Creado por</th>
                  {usuario && <th>Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {respuesta.results.map((jugador) => {
                  const esMio = miId !== null && jugador.creado_por === miId
                  return (
                    <tr key={jugador.id}>
                      <td>
                        <span className="camiseta">{jugador.numero}</span>
                      </td>
                      <td>
                        <Link to={`/jugadores/${jugador.id}`}>{jugador.nombre}</Link>
                      </td>
                      <td>
                        <span className={`etiqueta-posicion posicion-${jugador.posicion}`}>
                          {textoPosicion(jugador.posicion)}
                        </span>
                      </td>
                      <td>
                        <Link to={`/equipos/${jugador.equipo}/partidos`}>{jugador.equipo_nombre}</Link>
                      </td>
                      <td>{jugador.creado_por_nombre || '—'}</td>
                      {usuario && (
                        <td className="lista-acciones">
                          {esMio ? (
                            <>
                              <Link to={`/jugadores/${jugador.id}/editar`} className="boton boton-secundario">
                                Editar
                              </Link>
                              <button
                                type="button"
                                className="boton-secundario"
                                onClick={() => borrar(jugador)}
                                disabled={borrandoId === jugador.id}
                              >
                                {borrandoId === jugador.id ? 'Borrando…' : 'Borrar'}
                              </button>
                            </>
                          ) : (
                            <span className="texto-suave">creado por otra persona</span>
                          )}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <nav className="paginacion" aria-label="Paginación">
            <span>
              {respuesta.count} {respuesta.count === 1 ? 'resultado' : 'resultados'}
            </span>
            <button
              type="button"
              className="boton-secundario"
              onClick={() => cambiarParametro('page', String(pagina - 1))}
              disabled={!respuesta.previous}
            >
              ‹ Anterior
            </button>
            <span>
              Página {pagina} de {totalPaginas}
            </span>
            <button
              type="button"
              className="boton-secundario"
              onClick={() => cambiarParametro('page', String(pagina + 1))}
              disabled={!respuesta.next}
            >
              Siguiente ›
            </button>
          </nav>
        </>
      )}
    </section>
  )
}
