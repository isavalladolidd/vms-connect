import { motion, useReducedMotion } from 'motion/react'
import { testimonials } from '../data/content'

export default function Testimonials() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section id="testimonios" className="section">
      <div className="container">
        <div className="section-header-split">
          <div>
            <p className="mono-label">03 // REFERENCIAS DE OPERACIÓN</p>
            <h2 className="section__title">Respaldo técnico comprobado en campo</h2>
          </div>
          <div className="section-header-split__right">
            <p className="section__lead">
              Lo que opinan quienes han confiado la continuidad de sus redes y sistemas a
              nuestro equipo de ingeniería.
            </p>
          </div>
        </div>

        <div className="testimonials-grid">
          {testimonials.map((t, idx) => (
            <motion.figure
              key={t.author}
              className="quote-card"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
            >
              <div className="quote-card__meta">
                <span className="mono-code">REF-0{idx + 1}</span>
                <span className="status-pill">SERVICIO VERIFICADO</span>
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
