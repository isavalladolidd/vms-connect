import { motion, useReducedMotion } from 'motion/react'
import { solutions } from '../data/content'
import { ServiceIcon, IconArrowUpRight } from './Icons'

export default function Solutions() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section id="soluciones" className="section section--alt">
      <div className="container">
        <div className="editorial-section-head">
          <div className="editorial-section-head__meta">
            <span className="section-num">02</span>
            <span className="mono-label">DESPLIEGUE DE CAMPO // HARDWARE Y SOFTWARE</span>
          </div>
          <div className="editorial-section-head__main">
            <h2 className="section__title">
              Soluciones que instalamos, configuramos y{' '}
              <span className="serif-italic">mantenemos en operación.</span>
            </h2>
            <div className="editorial-section-head__aside">
              <p className="section__lead">
                Desde la alineación de antenas en torres de comunicaciones y peinado de
                cuartos de datos hasta ruteo BGP/OSPF y automatización analítica en Python.
              </p>
            </div>
          </div>
        </div>

        <div className="solutions-blueprint-grid">
          {solutions.map((s, n) => (
            <motion.a
              key={s.title}
              href="#contacto"
              className={`blueprint-cell ${n === 0 || n === 5 ? 'blueprint-cell--wide' : ''}`}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: n * 0.05 }}
            >
              <div className="blueprint-cell__head">
                <span className="mono-code">[{s.code}]</span>
                <span className="blueprint-cell__tag">{s.tag}</span>
              </div>

              <div className="blueprint-cell__body">
                <div className="blueprint-cell__icon">
                  <ServiceIcon name={s.iconName} />
                </div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>

              <div className="blueprint-cell__foot">
                <span className="mono-spec">{s.spec}</span>
                <span className="blueprint-cell__arrow" aria-hidden="true">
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
