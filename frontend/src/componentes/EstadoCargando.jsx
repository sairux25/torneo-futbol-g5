import { useEffect, useState } from 'react'
import './Estados.css'

// Si tarda más de 3 segundos, avisa que Render (plan gratis) puede estar despertando.
export default function EstadoCargando({ texto = 'Cargando…' }) {
  const [tardando, setTardando] = useState(false)

  useEffect(() => {
    const temporizador = setTimeout(() => setTardando(true), 3000)
    return () => clearTimeout(temporizador)
  }, [])

  return (
    <div className="estado" role="status" aria-live="polite">
      <p>{texto}</p>
      {tardando && <p className="estado__detalle">El servidor está despertando…</p>}
    </div>
  )
}
