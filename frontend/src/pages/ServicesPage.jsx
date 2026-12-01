import { motion } from 'motion/react'
import Services from '../components/Services'
import ContactSection from '../components/ContactSection'
import { brand } from '../data/content'
import { IconWhatsApp, IconMail } from '../components/Icons'

export default function ServicesPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <motion.div
            className="page-hero__inner"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="mono-badge">
              <span className="status-led" aria-hidden="true" />
              <span>CATÁLOGO TÉCNICO Y MATRIZ DE PRECIOS // MXN</span>
            </div>
            <h1 className="page-hero__title">
              Servicios de ingeniería, telecomunicaciones y software
            </h1>
            <p className="page-hero__lead">
              Consulta qué incluye cada especialidad y los rangos de inversión de referencia.
              Para enlaces de largo alcance, cableado estructurado multi-nodo o desarrollos a
              medida, realizamos un levantamiento técnico sin compromiso.
            </p>
            <div className="page-hero__ctas">
              <a
                href={`https://wa.me/${brand.phone}?text=${encodeURIComponent(
                  `Hola ${brand.name}, deseo solicitar una cotización formal.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary"
              >
                <IconWhatsApp /> Hablar con un ingeniero
              </a>
              <a href={`mailto:${brand.email}`} className="btn btn--ghost-dark">
                <IconMail /> {brand.email}
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <Services detailed={true} />
      <ContactSection />
    </>
  )
}
