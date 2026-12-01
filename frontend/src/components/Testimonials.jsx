import { motion, useReducedMotion } from 'motion/react'
import { testimonials, clients } from '../data/content'

export default function Testimonials() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section id="testimonios" className="section">
      <div className="container">
        <div className="editorial-section-head">
          <div className="editorial-section-head__meta">
            <span className="section-num">03</span>
            <span className="mono-label">BITÁCORA DE RESPUESTA // TESTIMONIOS</span>
          </div>
          <div className="editorial-section-head__main">
            <h2 className="section__title">
              Respaldo técnico comprobado{' '}
              <span className="serif-italic">cuando más importa.</span>
            </h2>
            <div className="editorial-section-head__aside">
              <p className="section__lead">
                Más de dos décadas resolviendo retos de conectividad rural, redes empresariales
                y administración de servidores en México.
              </p>
            </div>
          </div>
        </div>

        <div className="testimonials-editorial">
          {testimonials.map((t, idx) => (
            <motion.figure
              key={t.author}
              className="editorial-quote"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
            >
              <div className="editorial-quote__top">
                <span className="mono-code">EXPEDIENTE // REF-0{idx + 1}</span>
                <span className="tag tag--teal">VERIFICADO</span>
              </div>
              <blockquote>“{t.quote}”</blockquote>
              <figcaption>
                <span className="avatar" aria-hidden="true">
                  {t.author[0]}
                </span>
                <div>
                  <strong>{t.author}</strong>
                  <small>{t.role}</small>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  )
}
