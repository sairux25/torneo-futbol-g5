const URL_API = import.meta.env.VITE_API_URL

// Hace una petición a la API y devuelve { ok, status, datos }.
// Si falla la red, status es 0. El token lo agrega la tarea F10.
export async function llamarApi(ruta, { metodo = 'GET', cuerpo } = {}) {
  const opciones = {
    method: metodo,
    headers: { Accept: 'application/json' },
  }

  if (cuerpo !== undefined) {
    opciones.headers['Content-Type'] = 'application/json'
    opciones.body = JSON.stringify(cuerpo)
  }

  try {
    const respuesta = await fetch(URL_API + ruta, opciones)
    let datos = null
    if (respuesta.status !== 204) {
      datos = await respuesta.json().catch(() => null)
    }
    return { ok: respuesta.ok, status: respuesta.status, datos }
  } catch {
    return { ok: false, status: 0, datos: null }
  }
}
