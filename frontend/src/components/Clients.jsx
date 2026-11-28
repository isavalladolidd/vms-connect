import { motion, useReducedMotion } from 'motion/react'
import { clients } from '../data/content'

export default function Clients() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section id="clientes" className="section section--alt">
      <div className="container">
        <div className="clients-layout">
          <div className="clients-layout__intro">
            <p className="mono-label">04 // ORGANIZACIONES E INSTITUCIONES</p>
            <h2 className="section__title">Clientes que operan con nuestra infraestructura</h2>
            <p className="section__lead">
              Experiencia atendiendo requerimientos de sector energético, administración
              pública estatal y telecomunicaciones privadas.
            </p>
          </div>

          <div className="clients-roster" role="list">
            {clients.map((c, idx) => (
              <motion.div
                key={c.name}
                role="listitem"
                className="client-plate"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.06 }}
              >
                <span className="mono-code">CL-0{idx + 1}</span>
                <strong className="client-plate__name">{c.name}</strong>
                <span className="client-plate__sector">{c.sector}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
