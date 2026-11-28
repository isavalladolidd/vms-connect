import { motion, useReducedMotion } from 'motion/react'
import { solutions } from '../data/content'
import { ServiceIcon, IconArrowUpRight } from './Icons'

export default function Solutions() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section id="soluciones" className="section section--dark">
      <div className="container">
        <div className="section-header-split">
          <div>
            <p className="mono-label">02 // CATÁLOGO DE IMPLEMENTACIÓN EN CAMPO</p>
            <h2 className="section__title">Soluciones que instalamos, configuramos y mantenemos</h2>
          </div>
          <div className="section-header-split__right">
            <p className="section__lead">
              Desde el montaje físico en torre y peinado de racks hasta el enrutamiento
              dinámico y procesamiento analítico en Python.
            </p>
          </div>
        </div>

        <div className="solutions-bento">
          {solutions.map((s, n) => (
            <motion.a
              key={s.title}
              href="#contacto"
              className={`bento-tile ${n === 0 || n === 5 ? 'bento-tile--wide' : ''}`}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: n * 0.05 }}
            >
              <div className="bento-tile__top">
                <span className="mono-code">{s.code}</span>
                <span className="bento-tile__tag">{s.tag}</span>
              </div>

              <div className="bento-tile__body">
                <div className="bento-tile__icon">
                  <ServiceIcon name={s.iconName} />
                </div>
                <h3>{s.title}</h3>
                <p className="bento-tile__desc">{s.desc}</p>
              </div>

              <div className="bento-tile__footer">
                <span className="mono-spec">{s.spec}</span>
                <span className="bento-tile__arrow" aria-hidden="true">
                  <IconArrowUpRight />
                </span>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  )
}
