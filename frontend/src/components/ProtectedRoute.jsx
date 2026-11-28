import { Navigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, requiredRole }) {
  const { user, isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="auth-gate" role="status" aria-live="polite">
        <div className="container auth-gate__inner">
          <span className="status-led status-led--pulse" aria-hidden="true" />
          <p className="mono-label">VERIFICANDO SESIÓN…</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/acceso" replace state={{ from: location.pathname }} />
  }

  if (requiredRole && user?.user_rol !== requiredRole) {
    return (
      <section className="not-found section">
        <div className="container">
          <div className="not-found__box">
            <p className="mono-label">ACCESO RESTRINGIDO</p>
            <h1 className="not-found__code">403</h1>
            <h2 className="not-found__title">Se requieren permisos de Administrador</h2>
            <p className="not-found__text">
              Tu cuenta actual (<strong>{user?.email}</strong>) tiene el rol{' '}
              <code>{user?.user_rol || 'user'}</code>. Solo las cuentas con la columna{' '}
              <code>user_rol = &quot;admin&quot;</code> pueden ingresar al Panel de Administración.
            </p>
            <div className="not-found__actions">
              <Link to="/panel" className="btn btn--primary">
                Ir a mi Portal de Cliente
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

  return children
}
