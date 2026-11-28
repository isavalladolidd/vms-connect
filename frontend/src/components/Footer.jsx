import { Link } from 'react-router-dom'
import { brand, nav, services } from '../data/content'
import { IconWhatsApp, IconMail } from './Icons'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <div className="logo logo--footer">
              <span className="logo__mark" aria-hidden="true">
                <span className="logo__v">V</span>
                <span className="logo__led" />
              </span>
              <span className="logo__text">
                <strong>{brand.name}</strong>
                <small>{brand.tagline}</small>
              </span>
            </div>
            <p className="footer__desc">
              Ingeniería en redes de telecomunicaciones, servidores Linux/BSD, enlaces de
              microondas, desarrollo web y ciencia de datos con Python en México.
            </p>
            <div className="footer__direct">
              <a
                href={`https://wa.me/${brand.phone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__chip"
              >
                <IconWhatsApp /> {brand.phoneLabel}
              </a>
              <a href={`mailto:${brand.email}`} className="footer__chip">
                <IconMail /> {brand.email}
              </a>
            </div>
          </div>

          <div className="footer__col">
            <h4>Navegación</h4>
            {nav.map((n) => (
              <Link key={n.href} to={n.href}>
                {n.label}
              </Link>
            ))}
            <Link to="/acceso">Acceso Clientes</Link>
            <Link to="/panel">Portal Técnico</Link>
          </div>

          <div className="footer__col">
            <h4>Servicios y Tarifas</h4>
            {services.map((s) => (
              <Link key={s.id} to="/servicios">
                {s.shortTitle} ({s.priceLabel})
              </Link>
            ))}
          </div>
        </div>

        <div className="footer__bottom">
          <p>© {new Date().getFullYear()} {brand.name}. Todos los derechos reservados.</p>
          <p className="mono-label">INFRAESTRUCTURA · LINUX/BSD · TELECOM · PYTHON</p>
        </div>
      </div>
    </footer>
  )
}
