import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { services, brand } from '../data/content'
import {
  ServiceIcon,
  IconCheck,
  IconWhatsApp,
  IconMail,
  IconArrowUpRight,
} from './Icons'

export default function Services({ detailed = false }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section id="servicios" className="section services-section">
      <div className="container">
        <div className="section-header-split">
          <div>
            <p className="mono-label">01 // ARQUITECTURA DE SERVICIOS Y TARIFAS</p>
            <h2 className="section__title">
              Ingeniería de redes, software y datos con precios transparentes
            </h2>
          </div>
          <div className="section-header-split__right">
            <p className="section__lead">
              Diseñamos, instalamos y operamos infraestructura crítica para empresas e
              instituciones. Consulta nuestros alcances base o solicita un levantamiento
              técnico a medida.
            </p>
            {!detailed && (
              <Link to="/servicios" className="text-link">
                Ver matriz completa de planes y desglose técnico <IconArrowUpRight />
              </Link>
            )}
          </div>
        </div>

        <div className="services-matrix">
          {services.map((s, idx) => {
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
                className="service-spec-card"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
              >
                <div className="service-spec-card__top">
                  <div className="service-spec-card__meta">
                    <span className="mono-code">{s.code}</span>
                    <span className="tag">{s.badge}</span>
                  </div>

                  <div className="service-spec-card__title-row">
                    <span className="service-icon-box" aria-hidden="true">
                      <ServiceIcon name={s.iconName} />
                    </span>
                    <div>
                      <h3 className="service-spec-card__title">{s.title}</h3>
                      <p className="service-spec-card__summary">{s.text}</p>
                    </div>
                  </div>
                </div>

                <div className="service-spec-card__pricing">
                  <div className="price-callout">
                    <span className="mono-label">INVERSIÓN ESTIMADA</span>
                    <strong className="price-callout__amount">{s.priceLabel}</strong>
                    <span className="price-callout__note">{s.priceNote}</span>
                  </div>
                </div>

                <div className="service-spec-card__includes">
                  <p className="mono-label">QUÉ INCLUYE EL ALCANCE:</p>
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
                </div>

                {detailed && s.tiers && (
                  <div className="service-spec-card__tiers">
                    <p className="mono-label">MODALIDADES DE CONTRATACIÓN:</p>
                    <div className="tier-list">
                      {s.tiers.map((tier) => (
                        <div key={tier.name} className="tier-item">
                          <div className="tier-item__head">
                            <strong>{tier.name}</strong>
                            <span className="mono-price">{tier.price}</span>
                          </div>
                          <p>{tier.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="service-spec-card__actions">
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
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
