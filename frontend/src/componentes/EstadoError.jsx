import './Estados.css'

export default function EstadoError({ mensaje = 'Algo salió mal.', alReintentar }) {
  return (
    <div className="estado estado--error" role="alert">
      <p>{mensaje}</p>
      {alReintentar && (
        <button type="button" onClick={alReintentar}>
          Reintentar
        </button>
      )}
    </div>
  )
}
