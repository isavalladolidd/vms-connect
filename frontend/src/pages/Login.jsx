import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { useAuth } from '../context/AuthContext'
import { brand } from '../data/content'
import { IconLock, IconArrowUpRight } from '../components/Icons'

export default function Login() {
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { login, signup, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTarget = location.state?.from || '/panel'

  if (isAuthenticated) {
    return (
      <section className="auth-page section">
        <div className="container auth-page__grid">
          <div className="auth-panel">
            <p className="mono-label">SESIÓN ACTIVA // NOC VMS</p>
            <h1 className="auth-panel__title">Ya has iniciado sesión</h1>
            <p className="auth-panel__desc">
              Tu sesión se encuentra autenticada y sincronizada con el servidor.
            </p>
            <div className="auth-panel__actions">
              <Link to="/panel" className="btn btn--primary">
                Ir al Portal de Clientes <IconArrowUpRight />
              </Link>
              <Link to="/" className="btn btn--outline">
                Volver al inicio
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setInfoMessage('')

    if (!email.trim() || !password) {
      setError('Por favor ingresa tu correo electrónico y contraseña.')
      return
    }

    setSubmitting(true)
    if (mode === 'login') {
      const result = await login(email, password)
      setSubmitting(false)
      if (!result.ok) {
        setError(result.error)
        return
      }
      navigate(redirectTarget, { replace: true })
    } else {
      const result = await signup(email, password, name)
      setSubmitting(false)
      if (!result.ok) {
        setError(result.error)
        return
      }
      if (result.confirmationRequired) {
        setInfoMessage(
          'Cuenta registrada correctamente. Revisa tu bandeja de correo para confirmar tu cuenta antes de iniciar sesión.'
        )
        setMode('login')
      } else {
        navigate(redirectTarget, { replace: true })
      }
    }
  }

  return (
    <section className="auth-page">
      <div className="container auth-page__grid">
        <motion.div
          className="auth-brief"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="mono-badge">
            <span className="status-led" aria-hidden="true" />
            <span>AUTENTICACIÓN SUPABASE // VMS-GATEWAY</span>
          </div>
          <h1 className="auth-brief__title">
            Portal técnico y gestión de servicios
          </h1>
          <p className="auth-brief__lead">
            Accede a la consola de cliente de <strong>{brand.name}</strong> para consultar
            el estado de tus enlaces, solicitudes de soporte, bitácoras de mantenimiento
            y documentación de infraestructura.
          </p>

          <dl className="spec-list">
            <div className="spec-list__row">
              <dt>Protocolo</dt>
              <dd>JWT Bearer + Renovación silenciosa de sesión</dd>
            </div>
            <div className="spec-list__row">
              <dt>Control de acceso</dt>
              <dd>Row Level Security (RLS) por cliente</dd>
            </div>
            <div className="spec-list__row">
              <dt>Mesa de ayuda directa</dt>
              <dd>
                <a href={`tel:${brand.phone}`} className="text-link">
                  {brand.phoneLabel}
                </a>
              </dd>
            </div>
          </dl>
        </motion.div>

        <motion.div
          className="auth-panel"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          <div className="auth-panel__header">
            <img
              src="/logo transparency-cut.png"
              alt="VMS Network & Computing"
              style={{ height: '42px', width: 'auto' }}
            />
            <div>
              <p className="mono-label">TERMINAL DE ACCESO</p>
              <h2 className="auth-panel__title">
                {mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta de cliente'}
              </h2>
            </div>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Modo de autenticación">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'auth-tab--active' : ''}`}
              onClick={() => {
                setMode('login')
                setError('')
                setInfoMessage('')
              }}
            >
              Ingresar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`auth-tab ${mode === 'signup' ? 'auth-tab--active' : ''}`}
              onClick={() => {
                setMode('signup')
                setError('')
                setInfoMessage('')
              }}
            >
              Registrar cuenta
            </button>
          </div>

          {error && (
            <div className="alert alert--error" role="alert">
              <strong>Error de autenticación:</strong> {error}
            </div>
          )}

          {infoMessage && (
            <div className="alert alert--success" role="status">
              {infoMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {mode === 'signup' && (
              <div className="form-field">
                <label htmlFor="auth-name">Nombre o empresa (opcional)</label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Ej. Ing. Carlos Mendoza / RMO Telecom"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={submitting}
                />
              </div>
            )}

            <div className="form-field">
              <label htmlFor="auth-email">Correo electrónico corporativo</label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                placeholder="usuario@empresa.mx"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="form-field">
              <label htmlFor="auth-password">Contraseña</label>
              <input
                id="auth-password"
                type="password"
                required
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
              />
              {mode === 'signup' && (
                <small className="form-hint">Mínimo 6 caracteres.</small>
              )}
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--full"
              disabled={submitting}
            >
              {submitting
                ? 'Autenticando con el servidor…'
                : mode === 'login'
                ? 'Acceder al portal'
                : 'Crear cuenta'}
            </button>
          </form>

          <div className="auth-panel__footer">
            <p>
              ¿Aún no eres cliente o necesitas una cotización de infraestructura?{' '}
              <Link to="/#contacto" className="text-link">
                Solicita atención técnica aquí
              </Link>
              .
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
