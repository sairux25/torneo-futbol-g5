import { llamarApi } from '../servicios/api.js'

export const TAMANO_PAGINA = 10

export const POSICIONES = [
  { valor: 'portero', texto: 'Portero' },
  { valor: 'defensa', texto: 'Defensa' },
  { valor: 'medio', texto: 'Medio' },
  { valor: 'delantero', texto: 'Delantero' },
]

export function textoPosicion(valor) {
  return POSICIONES.find((p) => p.valor === valor)?.texto ?? valor
}

// Convierte el "next" absoluto de DRF (http://.../api/equipos/?page=2) en una ruta para llamarApi.
function rutaRelativa(urlAbsoluta) {
  const url = new URL(urlAbsoluta)
  return url.pathname + url.search
}

// Trae todos los equipos recorriendo las páginas (para el select del filtro).
export async function traerTodosLosEquipos() {
  let ruta = '/api/equipos/'
  const equipos = []
  while (ruta) {
    const { ok, datos } = await llamarApi(ruta)
    if (!ok || !datos) return null
    equipos.push(...datos.results)
    ruta = datos.next ? rutaRelativa(datos.next) : null
  }
  return equipos
}

// Mensaje claro según la respuesta de un DELETE fallido.
export function mensajeErrorBorrar(status) {
  if (status === 401) return 'Tu sesión venció. Vuelve a iniciar sesión para borrar.'
  if (status === 403) return 'Este registro no es tuyo, no lo puedes borrar.'
  if (status === 0) return 'No hay conexión con el servidor.'
  return 'No se pudo borrar el jugador.'
}
