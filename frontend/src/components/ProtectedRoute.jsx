import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="auth-gate" role="status" aria-live="polite">
        <div className="container auth-gate__inner">
          <span className="status-led status-led--pulse" aria-hidden="true" />
          <p className="mono-label">VERIFICANDO SESIÓN Y CREDENCIALES DE RED…</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/acceso" replace state={{ from: location.pathname }} />
  }

  return children
}
