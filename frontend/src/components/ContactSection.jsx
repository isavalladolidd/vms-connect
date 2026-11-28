import { useState } from 'react'
import { brand, services } from '../data/content'
import { IconWhatsApp, IconMail } from './Icons'

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')

export default function ContactSection() {
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [serviceId, setServiceId] = useState(services[0].id)
  const [details, setDetails] = useState('')
  const [channel, setChannel] = useState('panel')
  const [feedback, setFeedback] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const selectedService = services.find((s) => s.id === serviceId) || services[0]

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim() || !details.trim()) {
      setFeedback('Por favor indica tu nombre y tu duda o requerimiento.')
      return
    }
    setFeedback('')
    setSuccessMsg('')
    setSubmitting(true)

    try {
      await fetch(`${API_BASE}/doubts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: name.trim(),
          company: company.trim() || 'Particular',
          email: email.trim() || 'contacto@cliente.mx',
          phone: phone.trim() || 'No especificado',
          serviceId: selectedService.id,
          serviceTitle: selectedService.title,
          question: details.trim(),
        }),
      })
      setSuccessMsg(
        'Tu duda / solicitud quedó registrada en el Panel de Administración de V Microsistemas.'
      )
    } catch {
      // Continue with external channel if offline
    } finally {
      setSubmitting(false)
    }

    const summary = [
      `Hola ${brand.name}, tengo una consulta / solicitud de cotización:`,
      `• Nombre: ${name.trim()}`,
      company.trim() ? `• Empresa/Institución: ${company.trim()}` : null,
      email.trim() ? `• Correo: ${email.trim()}` : null,
      phone.trim() ? `• Teléfono: ${phone.trim()}` : null,
      `• Servicio de interés: ${selectedService.title} (${selectedService.priceLabel})`,
      `• Consulta: ${details.trim()}`,
    ]
      .filter(Boolean)
      .join('\n')

    if (channel === 'whatsapp') {
      const url = `https://wa.me/${brand.phone}?text=${encodeURIComponent(summary)}`
      window.open(url, '_blank', 'noopener,noreferrer')
    } else if (channel === 'email') {
      const subject = encodeURIComponent(
        `Consulta ${selectedService.title} - ${name.trim()}`
      )
      const body = encodeURIComponent(summary)
      window.location.href = `mailto:${brand.email}?subject=${subject}&body=${body}`
    } else {
      setName('')
      setCompany('')
      setEmail('')
      setPhone('')
      setDetails('')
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

          {successMsg && (
            <div className="alert alert--success" role="status">
              {successMsg}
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

            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="contact-email">Correo electrónico</label>
                <input
                  id="contact-email"
                  type="email"
                  placeholder="laura@empresa.mx"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="contact-phone">Teléfono / WhatsApp</label>
                <input
                  id="contact-phone"
                  type="tel"
                  placeholder="+52 954 000 0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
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
              <label htmlFor="contact-details">Duda, consulta o descripción del proyecto *</label>
              <textarea
                id="contact-details"
                rows="4"
                required
                placeholder="Escribe tu duda técnica o proyecto (ej. enlazar dos sucursales a 12 km, reordenar un rack o desarrollar un portal web)..."
                value={details}
                onChange={(e) => setDetails(e.target.value)}
              />
            </div>

            <div className="contact-form__actions">
              <button
                type="submit"
                disabled={submitting}
                onClick={() => setChannel('panel')}
                className="btn btn--primary"
              >
                <span>Enviar Consulta Directa</span>
              </button>
              <button
                type="submit"
                disabled={submitting}
                onClick={() => setChannel('whatsapp')}
                className="btn btn--outline"
              >
                <IconWhatsApp />
                <span>Enviar por WhatsApp</span>
              </button>
              <button
                type="submit"
                disabled={submitting}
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
