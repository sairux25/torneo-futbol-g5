import './Estados.css'

export default function EstadoVacio({ mensaje = 'No hay nada para mostrar.' }) {
  return (
    <div className="estado">
      <p>{mensaje}</p>
    </div>
  )
}
