import { Routes, Route } from 'react-router-dom'
import BarraSuperior from './componentes/BarraSuperior.jsx'
import RutaPrivada from './componentes/RutaPrivada.jsx'
import ListaJugadores from './vistas/ListaJugadores.jsx'
import FormularioJugador from './vistas/FormularioJugador.jsx'
import DetalleJugador from './vistas/DetalleJugador.jsx'
import PartidosEquipo from './vistas/PartidosEquipo.jsx'
import Login from './vistas/Login.jsx'
import NoEncontrada from './vistas/NoEncontrada.jsx'

// Todas las rutas definitivas. Solo se editan en la tarea F2.
export default function App() {
  return (
    <>
      <BarraSuperior />
      <main>
        <Routes>
          <Route path="/" element={<ListaJugadores />} />
          <Route
            path="/jugadores/nuevo"
            element={
              <RutaPrivada>
                <FormularioJugador />
              </RutaPrivada>
            }
          />
          <Route path="/jugadores/:id" element={<DetalleJugador />} />
          <Route
            path="/jugadores/:id/editar"
            element={
              <RutaPrivada>
                <FormularioJugador />
              </RutaPrivada>
            }
          />
          <Route path="/equipos/:id/partidos" element={<PartidosEquipo />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>
    </>
  )
}
