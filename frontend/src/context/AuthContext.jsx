import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'

const AuthContext = createContext(null)

const STORAGE_KEY = 'vms_auth_session_v1'
const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')
const CLIENT_TOKEN = import.meta.env.VITE_APP_CLIENT_TOKEN || '352930a1481b1cb715517694faf6a67fd1580ebb39ca5ecba20b4bfba19c94f6'

function readStoredSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.access_token) return null
    return parsed
  } catch {
    return null
  }
}

function writeStoredSession(session) {
  try {
    if (!session) {
      localStorage.removeItem(STORAGE_KEY)
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    }
  } catch {
    // Ignore storage quota errors
  }
}

function translateAuthError(status, message, isNetworkError) {
  if (isNetworkError) {
    return 'No se pudo conectar con el servidor backend local (http://localhost:3000). Verifica que el backend esté corriendo.'
  }
  const lower = String(message || '').toLowerCase()
  if (status === 503 || lower.includes('fetch failed') || lower.includes('unreachable') || lower.includes('enotfound')) {
    return 'El proyecto de Supabase configurado en backend/.env (SUPABASE_URL) no responde o se encuentra pausado/inactivo (DNS ENOTFOUND). Reactiva el proyecto en el panel de Supabase o actualiza SUPABASE_URL.'
  }
  if (status === 401) {
    return 'Credenciales inválidas. Verifica tu correo electrónico y contraseña.'
  }
  if (status === 403) {
    return 'Acceso rechazado por llave de cliente inválida (VITE_APP_CLIENT_TOKEN / SUPER_SECRET_KEY).'
  }
  if (status === 400) {
    if (lower.includes('password')) {
      return 'La contraseña debe tener al menos 6 caracteres.'
    }
    if (lower.includes('already registered')) {
      return 'Este correo electrónico ya está registrado.'
    }
    if (message) {
      return `No se pudo completar el registro: ${message}`
    }
    return 'Por favor completa todos los campos requeridos con un formato válido.'
  }
  return 'Ocurrió un error al procesar tu solicitud. Intenta nuevamente en unos momentos.'
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStoredSession())
  const [user, setUser] = useState(() => readStoredSession()?.user || null)
  const [loading, setLoading] = useState(true)
  const refreshTimerRef = useRef(null)

  const clearAuth = useCallback(() => {
    setSession(null)
    setUser(null)
    writeStoredSession(null)
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current)
      refreshTimerRef.current = null
    }
  }, [])

  const refreshSession = useCallback(async (currentRefreshToken, currentUser) => {
    if (!currentRefreshToken) {
      clearAuth()
      return null
    }
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${CLIENT_TOKEN}`,
        },
        body: JSON.stringify({ refresh_token: currentRefreshToken }),
      })

      if (!res.ok) {
        clearAuth()
        return null
      }

      const data = await res.json()
      const nextUser = data.user || currentUser
      const nextSession = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: data.expires_at,
        user: nextUser,
      }
      setSession(nextSession)
      if (nextUser) setUser(nextUser)
      writeStoredSession(nextSession)
      return nextSession
    } catch {
      return null
    }
  }, [clearAuth])

  // Schedule silent refresh before token expiration
  useEffect(() => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current)
      refreshTimerRef.current = null
    }

    if (!session?.expires_at || !session?.refresh_token) return

    const nowSec = Math.floor(Date.now() / 1000)
    const secondsUntilRefresh = Math.max(15, session.expires_at - nowSec - 60)

    refreshTimerRef.current = setTimeout(() => {
      refreshSession(session.refresh_token, session.user)
    }, secondsUntilRefresh * 1000)

    return () => {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current)
      }
    }
  }, [session, refreshSession])

  // Verify stored session on boot via GET /auth/me (or silent refresh if expired)
  useEffect(() => {
    let active = true

    async function verifyOnBoot() {
      const stored = readStoredSession()
      if (!stored?.access_token) {
        if (active) setLoading(false)
        return
      }

      const nowSec = Math.floor(Date.now() / 1000)
      let currentSession = stored

      if (stored.expires_at && stored.expires_at <= nowSec + 30 && stored.refresh_token) {
        const refreshed = await refreshSession(stored.refresh_token, stored.user)
        if (!refreshed) {
          if (active) setLoading(false)
          return
        }
        currentSession = refreshed
      }

      try {
        const res = await fetch(`${API_BASE}/auth/me`, {
          headers: {
            Authorization: `Bearer ${currentSession.access_token}`,
          },
        })

        if (res.ok) {
          const me = await res.json()
          const updatedSession = { ...currentSession, user: me }
          if (active) {
            setSession(updatedSession)
            setUser(me)
            writeStoredSession(updatedSession)
          }
        } else if (res.status === 401 && currentSession.refresh_token) {
          const refreshed = await refreshSession(currentSession.refresh_token, currentSession.user)
          if (refreshed && active) {
            const retry = await fetch(`${API_BASE}/auth/me`, {
              headers: { Authorization: `Bearer ${refreshed.access_token}` },
            })
            if (retry.ok) {
              const me = await retry.json()
              const updatedSession = { ...refreshed, user: me }
              setSession(updatedSession)
              setUser(me)
              writeStoredSession(updatedSession)
            } else {
              clearAuth()
            }
          }
        } else {
          clearAuth()
        }
      } catch {
        // Keep cached user on offline/network error so UI doesn't flash unauthenticated if backend is temporarily unreachable
      } finally {
        if (active) setLoading(false)
      }
    }

    verifyOnBoot()
    return () => {
      active = false
    }
  }, [clearAuth, refreshSession])

  const login = useCallback(async (email, password) => {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${CLIENT_TOKEN}`,
        },
        body: JSON.stringify({ email: email.trim(), password }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        return {
          ok: false,
          error: translateAuthError(res.status, data?.error, false),
        }
      }

      const nextSession = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: data.expires_at,
        user: data.user,
      }
      setSession(nextSession)
      setUser(data.user)
      writeStoredSession(nextSession)
      return { ok: true, user: data.user }
    } catch {
      return {
        ok: false,
        error: translateAuthError(0, null, true),
      }
    }
  }, [])

  const signup = useCallback(async (email, password, name) => {
    try {
      const res = await fetch(`${API_BASE}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${CLIENT_TOKEN}`,
        },
        body: JSON.stringify({ email: email.trim(), password, name: name?.trim() }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        return {
          ok: false,
          error: translateAuthError(res.status, data?.error, false),
        }
      }

      if (data.access_token) {
        const nextSession = {
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          expires_at: data.expires_at,
          user: data.user,
        }
        setSession(nextSession)
        setUser(data.user)
        writeStoredSession(nextSession)
      }

      return {
        ok: true,
        confirmationRequired: Boolean(data.confirmation_required),
        user: data.user,
      }
    } catch {
      return {
        ok: false,
        error: translateAuthError(0, null, true),
      }
    }
  }, [])

  const logout = useCallback(async () => {
    const token = session?.access_token
    clearAuth()
    if (!token) return
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
    } catch {
      // Session is already cleared locally
    }
  }, [session, clearAuth])

  const fetchProfileRecord = useCallback(async () => {
    if (!session?.access_token || !user?.email) return null
    try {
      const res = await fetch(
        `${API_BASE}/users?email=${encodeURIComponent(user.email)}`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      )
      if (!res.ok) return null
      const data = await res.json()
      return data?.user_by_email || null
    } catch {
      return null
    }
  }, [session, user])

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isAuthenticated: Boolean(user && session?.access_token),
        login,
        signup,
        logout,
        refreshSession: () => refreshSession(session?.refresh_token, user),
        fetchProfileRecord,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider')
  }
  return ctx
}
