import { Link } from 'react-router-dom'

export default function NoEncontrada() {
  return (
    <section className="contenedor">
      <h1>Página no encontrada</h1>
      <p>La dirección que abriste no existe.</p>
      <Link to="/" className="boton">
        Volver a los jugadores
      </Link>
    </section>
  )
}
