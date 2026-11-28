import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { brand, nav } from '../data/content'
import { useAuth } from '../context/AuthContext'
import { IconLogOut, IconLock } from './Icons'

export default function Header() {
  const [open, setOpen] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  function handleNavClick(e, item) {
    setOpen(false)
    if (item.href.startsWith('/#')) {
      const hash = item.href.slice(1)
      if (location.pathname === '/') {
        e.preventDefault()
        const el = document.querySelector(hash)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' })
          window.history.replaceState(null, '', hash)
        }
      } else {
        e.preventDefault()
        navigate('/' + hash)
      }
    }
  }

  function isItemActive(item) {
    if (item.href === '/servicios') {
      return location.pathname === '/servicios'
    }
    if (item.href === '/#inicio') {
      return location.pathname === '/' && (!location.hash || location.hash === '#inicio')
    }
    if (item.href.startsWith('/#')) {
      return location.pathname === '/' && location.hash === item.href.slice(1)
    }
    return location.pathname === item.href
  }

  return (
    <header className="header">
      <a href="#main-content" className="skip-link">
        Saltar al contenido principal
      </a>
      <div className="container header__inner">
        <Link to="/" className="logo" onClick={() => setOpen(false)}>
          <img
            src="/one-line-logo-2.png"
            alt={`${brand.name} — ${brand.tagline}`}
            className="logo__img"
          />
        </Link>

        <nav className="nav-desktop" aria-label="Navegación principal">
          {nav.map((item) => {
            const active = isItemActive(item)
            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={(e) => handleNavClick(e, item)}
                className={`nav-link ${active ? 'nav-link--active' : ''}`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="nav-link__indicator"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            )
          })}
        </nav>

        <div className="header__auth">
          {isAuthenticated ? (
            <div className="user-bar">
              <Link
                to="/admin"
                className={`btn btn--sm ${location.pathname === '/admin' ? 'btn--primary' : 'btn--outline'}`}
              >
                <span>Panel Admin</span>
              </Link>
              <Link
                to="/panel"
                className={`user-bar__chip ${location.pathname === '/panel' ? 'user-bar__chip--active' : ''}`}
                title="Ir al Portal de Servicios"
              >
                <span className="status-led" aria-hidden="true" />
                <span className="user-bar__email">{user?.email}</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="btn btn--sm btn--outline"
                aria-label={`Cerrar sesión de ${user?.email}`}
              >
                <IconLogOut />
                <span>Salir</span>
              </button>
            </div>
          ) : (
            <div className="auth-cta-group" style={{ display: 'flex', gap: '8px' }}>
              <Link
                to="/admin"
                className={`btn btn--sm ${location.pathname === '/admin' ? 'btn--primary' : 'btn--outline'}`}
              >
                <span>Panel Admin</span>
              </Link>
              <Link
                to="/acceso"
                className={`btn btn--sm ${location.pathname === '/acceso' ? 'btn--primary' : 'btn--outline'}`}
              >
                <IconLock />
                <span>Acceso Clientes</span>
              </Link>
            </div>
          )}

          <button
            type="button"
            className="menu-btn"
            aria-label={open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            onClick={() => setOpen((prev) => !prev)}
          >
            <span className={`hamburger ${open ? 'hamburger--open' : ''}`} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav-drawer"
            className="nav-mobile"
            aria-label="Navegación móvil"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="container nav-mobile__inner">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={(e) => handleNavClick(e, item)}
                  className="nav-mobile__link"
                >
                  <span>{item.label}</span>
                  <span className="mono-label">→</span>
                </Link>
              ))}

              <div className="nav-mobile__auth">
                {isAuthenticated ? (
                  <>
                    <div className="nav-mobile__user">
                      <span className="status-led" aria-hidden="true" />
                      <span>Conectado: <strong>{user?.email}</strong></span>
                    </div>
                    <div className="nav-mobile__actions">
                      <Link
                        to="/panel"
                        className="btn btn--primary btn--full"
                        onClick={() => setOpen(false)}
                      >
                        Portal de Clientes
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false)
                          logout()
                        }}
                        className="btn btn--outline btn--full"
                      >
                        <IconLogOut /> Cerrar sesión
                      </button>
                    </div>
                  </>
                ) : (
                  <Link
                    to="/acceso"
                    className="btn btn--primary btn--full"
                    onClick={() => setOpen(false)}
                  >
                    <IconLock /> Acceso Clientes
                  </Link>
                )}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
