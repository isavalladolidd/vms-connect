import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { services, brand } from '../data/content'
import {
  ServiceIcon,
  IconCheck,
  IconWhatsApp,
  IconMail,
  IconArrowUpRight,
} from './Icons'

export default function Services({ detailed = false }) {
  const [activeId, setActiveId] = useState(services[0].id)
  const shouldReduceMotion = useReducedMotion()

  return (
    <section id="servicios" className="section services-editorial">
      <div className="container">
        <div className="editorial-section-head">
          <div className="editorial-section-head__meta">
            <span className="section-num">01</span>
            <span className="mono-label">ARQUITECTURA DE SERVICIOS // PRECIOS DE REFERENCIA MXN</span>
          </div>
          <div className="editorial-section-head__main">
            <h2 className="section__title">
              Infraestructura crítica, software y ciencia de datos{' '}
              <span className="serif-italic">cotizados con claridad.</span>
            </h2>
            <div className="editorial-section-head__aside">
              <p className="section__lead">
                Cada proyecto se documenta y entrega bajo estándares de ingeniería.
                Explora los alcances incluidos en cada división o solicita un levantamiento en sitio.
              </p>
              {!detailed && (
                <Link to="/servicios" className="editorial-link">
                  <span>Abrir catálogo de modalidades y tarifas</span>
                  <IconArrowUpRight />
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Architectural Ledger Accordion / Showcase */}
        <div className="ledger-table">
          {services.map((s, idx) => {
            const isExpanded = detailed || activeId === s.id
            const waText = encodeURIComponent(
              `Hola ${brand.name}, me interesa cotizar el servicio "${s.title}" (${s.priceLabel}).`
            )
            const mailSubject = encodeURIComponent(
              `Solicitud de cotización: ${s.title} (${s.code})`
            )
            const mailBody = encodeURIComponent(
              `Hola equipo de ${brand.name},\n\nMe interesa recibir información y cotización sobre el servicio de ${s.title} (${s.priceLabel}).\n\nDetalles de mi proyecto:\n- Ubicación / Ciudad:\n- Alcance estimado:\n- Teléfono de contacto:\n`
            )

            return (
              <motion.article
                key={s.id}
                className={`ledger-row ${isExpanded ? 'ledger-row--expanded' : ''}`}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <div
                  className="ledger-row__bar"
                  onClick={() => !detailed && setActiveId(s.id)}
                  role={!detailed ? 'button' : undefined}
                  tabIndex={!detailed ? 0 : undefined}
                  aria-expanded={isExpanded}
                  onKeyDown={(e) => {
                    if (!detailed && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault()
                      setActiveId(s.id)
                    }
                  }}
                >
                  <div className="ledger-row__index">
                    <span className="mono-code">0{idx + 1}</span>
                    <span className="ledger-row__icon">
                      <ServiceIcon name={s.iconName} />
                    </span>
                  </div>

                  <div className="ledger-row__heading">
                    <span className="ledger-row__badge">{s.badge}</span>
                    <h3 className="ledger-row__title">{s.title}</h3>
                  </div>

                  <div className="ledger-row__price-col">
                    <span className="mono-label">TARIFA BASE</span>
                    <strong className="ledger-row__price">{s.priceLabel}</strong>
                  </div>

                  {!detailed && (
                    <div className="ledger-row__toggle" aria-hidden="true">
                      <span>{isExpanded ? 'ACTIVO' : 'VER ESPECIFICACIÓN +'}</span>
                    </div>
                  )}
                </div>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      className="ledger-row__drawer"
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="ledger-drawer__grid">
                        <div className="ledger-drawer__col-desc">
                          <p className="ledger-drawer__summary">{s.text}</p>
                          <div className="ledger-price-box">
                            <span className="mono-label">INVERSIÓN DE REFERENCIA</span>
                            <strong className="ledger-price-box__val">{s.priceLabel}</strong>
                            <small className="ledger-price-box__note">{s.priceNote}</small>
                          </div>

                          <div className="ledger-drawer__ctas">
                            <a
                              href={`https://wa.me/${brand.phone}?text=${waText}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn--primary"
                            >
                              <IconWhatsApp />
                              <span>Cotizar por WhatsApp</span>
                            </a>
                            <a
                              href={`mailto:${brand.email}?subject=${mailSubject}&body=${mailBody}`}
                              className="btn btn--outline"
                            >
                              <IconMail />
                              <span>Solicitar por Correo</span>
                            </a>
                          </div>
                        </div>

                        <div className="ledger-drawer__col-specs">
                          <p className="mono-label">ALCANCE TÉCNICO INCLUIDO:</p>
                          <ul className="spec-checklist">
                            {s.includes.map((item) => (
                              <li key={item}>
                                <span className="spec-checklist__icon" aria-hidden="true">
                                  <IconCheck />
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>

                          {s.tiers && (
                            <div className="ledger-tiers">
                              <p className="mono-label">ESCALAS Y MODALIDADES DE CONTRATACIÓN:</p>
                              <div className="tier-grid">
                                {s.tiers.map((tier) => (
                                  <div key={tier.name} className="tier-card">
                                    <div className="tier-card__top">
                                      <strong>{tier.name}</strong>
                                      <span className="mono-price">{tier.price}</span>
                                    </div>
                                    <p>{tier.desc}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
