import { auth } from './firebase.js'

const URL_API = import.meta.env.VITE_API_URL

// Hace una petición a la API y devuelve { ok, status, datos }.
// Si falla la red, status es 0.
// Si hay sesión, agrega el token de Firebase justo antes de enviar. El token no se guarda en ningún lado.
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
    if (auth.currentUser) {
      const token = await auth.currentUser.getIdToken()
      opciones.headers.Authorization = `Bearer ${token}`
    }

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
