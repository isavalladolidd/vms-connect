import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { IconArrowUpRight } from '../components/Icons'

export default function NotFound() {
  return (
    <section className="not-found section">
      <div className="container">
        <motion.div
          className="not-found__box"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <p className="mono-label">ERROR HTTP 404 // RUTA NO ENCONTRADA EN TABLA DE ENRUTAMIENTO</p>
          <h1 className="not-found__code">404</h1>
          <h2 className="not-found__title">El nodo o página solicitada no existe</h2>
          <p className="not-found__text">
            Verifica la dirección URL o regresa a la página principal de V Microsistemas
            para explorar nuestros servicios de telecomunicaciones, desarrollo web, asesoría
            y ciencia de datos.
          </p>
          <div className="not-found__actions">
            <Link to="/" className="btn btn--primary">
              Volver al inicio <IconArrowUpRight />
            </Link>
            <Link to="/servicios" className="btn btn--outline">
              Ver servicios y tarifas
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
