import { useState } from 'react'
import { brand, services } from '../data/content'
import { IconWhatsApp, IconMail } from './Icons'

export default function ContactSection() {
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [serviceId, setServiceId] = useState(services[0].id)
  const [details, setDetails] = useState('')
  const [channel, setChannel] = useState('whatsapp')
  const [feedback, setFeedback] = useState('')

  const selectedService = services.find((s) => s.id === serviceId) || services[0]

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim() || !details.trim()) {
      setFeedback('Por favor indica tu nombre y una breve descripción de tu requerimiento.')
      return
    }
    setFeedback('')

    const summary = [
      `Hola ${brand.name}, solicito una cotización técnica:`,
      `• Nombre: ${name.trim()}`,
      company.trim() ? `• Empresa/Institución: ${company.trim()}` : null,
      `• Servicio de interés: ${selectedService.title} (${selectedService.priceLabel})`,
      `• Requerimiento: ${details.trim()}`,
    ]
      .filter(Boolean)
      .join('\n')

    if (channel === 'whatsapp') {
      const url = `https://wa.me/${brand.phone}?text=${encodeURIComponent(summary)}`
      window.open(url, '_blank', 'noopener,noreferrer')
    } else {
      const subject = encodeURIComponent(
        `Cotización ${selectedService.title} - ${name.trim()}`
      )
      const body = encodeURIComponent(summary)
      window.location.href = `mailto:${brand.email}?subject=${subject}&body=${body}`
    }
  }

  return (
    <section id="contacto" className="section contact-section">
      <div className="container contact-grid">
        <div className="contact-brief">
          <p className="mono-label">05 // DESPACHO DE INGENIERÍA Y COTIZACIONES</p>
          <h2 className="section__title">¿Listo para blindar o escalar tu red?</h2>
          <p className="section__lead">
            Cuéntanos tu proyecto de telecomunicaciones, servidores Linux/BSD, desarrollo
            web o analítica de datos. Nuestro equipo técnico responde directamente sin
            intermediarios comerciales.
          </p>

          <dl className="spec-list">
            <div className="spec-list__row">
              <dt>Línea directa / WhatsApp</dt>
              <dd>
                <a
                  href={`https://wa.me/${brand.phone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                >
                  {brand.phoneLabel}
                </a>
              </dd>
            </div>
            <div className="spec-list__row">
              <dt>Correo electrónico</dt>
              <dd>
                <a href={`mailto:${brand.email}`} className="text-link">
                  {brand.email}
                </a>
              </dd>
            </div>
            <div className="spec-list__row">
              <dt>Cobertura</dt>
              <dd>{brand.region}</dd>
            </div>
            <div className="spec-list__row">
              <dt>Horario de atención</dt>
              <dd>{brand.schedule}</dd>
            </div>
          </dl>
        </div>

        <div className="contact-card">
          <div className="contact-card__head">
            <span className="mono-label">SOLICITUD TÉCNICA RÁPIDA</span>
            <h3>Generar orden de cotización</h3>
          </div>

          {feedback && (
            <div className="alert alert--error" role="alert">
              {feedback}
            </div>
          )}

          <form onSubmit={handleSubmit} className="contact-form" noValidate>
            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="contact-name">Nombre completo *</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  placeholder="Ing. Laura Hernández"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="contact-company">Empresa o institución</label>
                <input
                  id="contact-company"
                  type="text"
                  placeholder="Opcional"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="contact-service">Especialidad requerida</label>
              <select
                id="contact-service"
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} — {s.priceLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="contact-details">Descripción del proyecto o falla *</label>
              <textarea
                id="contact-details"
                rows="4"
                required
                placeholder="Ej. Necesitamos enlazar dos sucursales a 12 km, reordenar un rack de 42U o desarrollar un portal web..."
                value={details}
                onChange={(e) => setDetails(e.target.value)}
              />
            </div>

            <div className="contact-form__actions">
              <button
                type="submit"
                onClick={() => setChannel('whatsapp')}
                className="btn btn--primary"
              >
                <IconWhatsApp />
                <span>Enviar por WhatsApp</span>
              </button>
              <button
                type="submit"
                onClick={() => setChannel('email')}
                className="btn btn--outline"
              >
                <IconMail />
                <span>Enviar por Correo</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
