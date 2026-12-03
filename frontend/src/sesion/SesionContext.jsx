import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, proveedor } from '../servicios/firebase.js'
import { llamarApi } from '../servicios/api.js'

const SesionContext = createContext(null)

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [miId, setMiId] = useState(null)
  // true hasta que Firebase diga si hay sesión o no. Así un F5 en una ruta privada no manda al login.
  const [verificandoSesion, setVerificandoSesion] = useState(true)

  useEffect(() => {
    const dejarDeEscuchar = onAuthStateChanged(auth, (usuarioFirebase) => {
      setUsuario(usuarioFirebase)
      // Ya se sabe si hay sesión: no se espera a la API (Render puede tardar en despertar).
      setVerificandoSesion(false)

      if (usuarioFirebase) {
        // Pide a la API el id del usuario en Django para comparar con creado_por.
        // Si /api/yo/ falla (por ejemplo, la F5 aún no está), miId queda en null y la app sigue.
        llamarApi('/api/yo/').then(({ ok, datos }) => {
          setMiId(ok && datos ? datos.id : null)
        })
      } else {
        setMiId(null)
      }
    })

    return dejarDeEscuchar
  }, [])

  async function iniciarSesion() {
    await signInWithPopup(auth, proveedor)
  }

  async function cerrarSesion() {
    await signOut(auth)
  }

  const valor = { usuario, miId, verificandoSesion, iniciarSesion, cerrarSesion }

  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>
}

export function useSesion() {
  const contexto = useContext(SesionContext)
  if (contexto === null) {
    throw new Error('useSesion() debe usarse dentro de <SesionProvider>.')
  }
  return contexto
}
