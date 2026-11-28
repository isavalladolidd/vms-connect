import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { io } from 'socket.io-client'
import { useAuth } from '../context/AuthContext'
import { brand, services } from '../data/content'
import {
  IconCheck,
  IconWhatsApp,
  IconMail,
  IconArrowUpRight,
} from '../components/Icons'

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')

export default function AdminPanel() {
  const { user, session } = useAuth()
  const [activeTab, setActiveTab] = useState('clients') // 'clients' | 'doubts' | 'users'
  const [clients, setClients] = useState([])
  const [doubts, setDoubts] = useState([])
  const [users, setUsers] = useState([])
  const [zones, setZones] = useState([])
  const [metrics, setMetrics] = useState(null)
  const [selectedClient, setSelectedClient] = useState(null)
  const [doubtFilter, setDoubtFilter] = useState('')
  const [userRoleFilter, setUserRoleFilter] = useState('')
  const [banner, setBanner] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // Reply state per doubt ID
  const [answerText, setAnswerText] = useState({})

  // New Doubt Form state (for quick recording by admin)
  const [newDoubtClient, setNewDoubtClient] = useState('')
  const [newDoubtCompany, setNewDoubtCompany] = useState('')
  const [newDoubtEmail, setNewDoubtEmail] = useState('')
  const [newDoubtService, setNewDoubtService] = useState(services[0].id)
  const [newDoubtQuestion, setNewDoubtQuestion] = useState('')

  // New User Form state
  const [uUsername, setUUsername] = useState('')
  const [uEmail, setUEmail] = useState('')
  const [uNumber, setUNumber] = useState('')
  const [uName, setUName] = useState('')
  const [uLastname, setULastname] = useState('')
  const [uRole, setURole] = useState('user')
  const [creatingUser, setCreatingUser] = useState(false)

  // New Client Form state
  const [cName, setCName] = useState('')
  const [cCompany, setCCompany] = useState('')
  const [cEmail, setCEmail] = useState('')
  const [cPhone, setCPhone] = useState('')
  const [cZoneId, setCZoneId] = useState('zone-costa')
  const [cPlan, setCPlan] = useState('Enlace Inalámbrico Empresarial')

  const headers = useCallback(() => {
    const h = { 'Content-Type': 'application/json' }
    if (session?.access_token) {
      h.Authorization = `Bearer ${session.access_token}`
    }
    return h
  }, [session])

  const loadAdminData = useCallback(async () => {
    try {
      const [clientsRes, doubtsRes, usersRes, zonesRes] = await Promise.all([
        fetch(`${API_BASE}/clients`, { headers: headers() }),
        fetch(`${API_BASE}/doubts`, { headers: headers() }),
        fetch(`${API_BASE}/admin/users`, { headers: headers() }),
        fetch(`${API_BASE}/zones`),
      ])

      if (clientsRes.ok) {
        const cData = await clientsRes.json()
        setClients(cData.clients || [])
        if (cData.metrics) setMetrics(cData.metrics)
      }
      if (doubtsRes.ok) {
        const dData = await doubtsRes.json()
        setDoubts(dData.doubts || [])
        if (dData.metrics) setMetrics(dData.metrics)
      }
      if (usersRes.ok) {
        const uData = await usersRes.json()
        setUsers(uData.users || [])
      }
      if (zonesRes.ok) {
        const zData = await zonesRes.json()
        setZones(zData.zones || [])
      }
    } catch {
      setErrorMsg('No se pudo conectar con el servidor para cargar los datos del panel.')
    }
  }, [headers])

  useEffect(() => {
    loadAdminData()
  }, [loadAdminData])

  // Real-time updates for doubts and users
  useEffect(() => {
    const socket = io(API_BASE, {
      auth: { token: session?.access_token },
      transports: ['websocket', 'polling'],
    })

    socket.on('doubt:created', () => {
      loadAdminData()
      setBanner('Nueva duda / consulta de cliente recibida en tiempo real.')
    })

    socket.on('doubt:updated', () => {
      loadAdminData()
    })

    socket.on('user:created', () => {
      loadAdminData()
    })

    socket.on('user:deleted', () => {
      loadAdminData()
    })

    return () => {
      socket.disconnect()
    }
  }, [session?.access_token, loadAdminData])

  async function handleCreateUser(e) {
    e.preventDefault()
    setErrorMsg('')
    setBanner('')

    if (!uName.trim() || !uEmail.trim()) {
      setErrorMsg('Por favor ingresa al menos el nombre y el correo electrónico del usuario.')
      return
    }

    setCreatingUser(true)
    try {
      const res = await fetch(`${API_BASE}/admin/users`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({
          username: uUsername.trim() || uEmail.trim().split('@')[0],
          email: uEmail.trim(),
          number: uNumber.trim() || '9540000000',
          name: uName.trim(),
          lastname: uLastname.trim(),
          user_role: uRole,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setUUsername('')
        setUEmail('')
        setUNumber('')
        setUName('')
        setULastname('')
        setURole('user')
        setBanner(`Usuario "${data.user.name} ${data.user.lastname}" (${data.user.email}) creado correctamente.`)
        await loadAdminData()
      } else {
        const err = await res.json().catch(() => ({}))
        setErrorMsg(err.error || 'No se pudo crear el usuario.')
      }
    } finally {
      setCreatingUser(false)
    }
  }

  async function handleDeleteUser(usr) {
    setErrorMsg('')
    setBanner('')
    const res = await fetch(`${API_BASE}/admin/users/${encodeURIComponent(usr.id)}`, {
      method: 'DELETE',
      headers: headers(),
    })

    if (res.ok) {
      setBanner(`Usuario "${usr.name} ${usr.lastname}" (${usr.email}) eliminado del sistema.`)
      await loadAdminData()
    } else {
      setErrorMsg('No fue posible eliminar el usuario seleccionado.')
    }
  }

  async function handleCreateClient(e) {
    e.preventDefault()
    if (!cName.trim() || !cEmail.trim()) {
      setErrorMsg('Nombre y correo del cliente son obligatorios.')
      return
    }
    setErrorMsg('')
    const res = await fetch(`${API_BASE}/clients`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        name: cName.trim(),
        company: cCompany.trim() || 'Empresa',
        email: cEmail.trim(),
        phone: cPhone.trim() || '+52 954 000 0000',
        zoneId: cZoneId,
        servicePlan: cPlan.trim(),
      }),
    })
    if (res.ok) {
      setCName('')
      setCCompany('')
      setCEmail('')
      setCPhone('')
      setBanner('Nuevo cliente registrado en el padrón.')
      await loadAdminData()
    }
  }

  async function handleCreateDoubt(e) {
    e.preventDefault()
    if (!newDoubtClient.trim() || !newDoubtQuestion.trim()) {
      setErrorMsg('Ingresa el nombre del cliente y la duda o consulta.')
      return
    }
    setErrorMsg('')
    const srv = services.find((s) => s.id === newDoubtService) || services[0]
    const res = await fetch(`${API_BASE}/doubts`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        clientName: newDoubtClient.trim(),
        company: newDoubtCompany.trim() || 'Cliente',
        email: newDoubtEmail.trim() || 'cliente@empresa.mx',
        serviceId: srv.id,
        serviceTitle: srv.title,
        question: newDoubtQuestion.trim(),
      }),
    })
    if (res.ok) {
      setNewDoubtClient('')
      setNewDoubtCompany('')
      setNewDoubtEmail('')
      setNewDoubtQuestion('')
      setBanner('Duda / consulta registrada correctamente.')
      await loadAdminData()
    }
  }

  async function handleAnswerDoubt(doubtId, statusOverride) {
    const reply = answerText[doubtId]
    const res = await fetch(`${API_BASE}/doubts/${encodeURIComponent(doubtId)}`, {
      method: 'PATCH',
      headers: headers(),
      body: JSON.stringify({
        answer: reply !== undefined ? reply : undefined,
        status: statusOverride || 'RESPONDIDA',
      }),
    })
    if (res.ok) {
      setBanner(`Consulta ${doubtId} actualizada a estado RESPONDIDA.`)
      await loadAdminData()
    }
  }

  async function handleDeleteDoubt(doubtId) {
    const res = await fetch(`${API_BASE}/doubts/${encodeURIComponent(doubtId)}`, {
      method: 'DELETE',
      headers: headers(),
    })
    if (res.ok) {
      setBanner('Consulta eliminada del listado.')
      await loadAdminData()
    }
  }

  const filteredDoubts = doubts.filter((d) => {
    if (doubtFilter && d.status !== doubtFilter) return false
    return true
  })

  const filteredUsers = users.filter((u) => {
    if (userRoleFilter && u.user_rol !== userRoleFilter) return false
    return true
  })

  const roleLabel = (r) => {
    if (r === 'admin') return 'Administrador'
    if (r === 'employee') return 'Técnico / Operador'
    return 'Cliente (Usuario)'
  }

  return (
    <section className="dashboard section">
      <div className="container">
        <motion.div
          className="dashboard__header"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div>
            <div className="mono-badge">
              <span className="status-led" aria-hidden="true" />
              <span>ADMINISTRACIÓN GENERAL // V MICROSISTEMAS</span>
            </div>
            <h1 className="dashboard__title">Panel de Administración</h1>
            <p className="dashboard__subtitle">
              Gestiona el directorio de clientes, responde cada duda o consulta recibida y
              crea o elimina usuarios del sistema.
              {user?.email ? ` (Sesión: ${user.email})` : ''}
            </p>
          </div>
          <div className="dashboard__actions">
            <Link to="/panel" className="btn btn--outline btn--sm">
              Ir a Tickets y Mapa GIS <IconArrowUpRight />
            </Link>
            <Link to="/servicios" className="btn btn--outline btn--sm">
              Ver Tarifas Públicas
            </Link>
          </div>
        </motion.div>

        {banner && (
          <div className="alert alert--success" role="status">
            {banner}
          </div>
        )}

        {errorMsg && (
          <div className="alert alert--error" role="alert">
            {errorMsg}
          </div>
        )}

        {/* KPI Summary Strip */}
        <div className="kpi-strip">
          <div className="kpi-box">
            <span className="mono-label">CLIENTES ACTIVOS</span>
            <strong className="kpi-box__val">{clients.length}</strong>
            <small>Con expediente de enlaces y dudas</small>
          </div>
          <div className="kpi-box">
            <span className="mono-label">DUDAS Y CONSULTAS</span>
            <strong className="kpi-box__val">{doubts.length}</strong>
            <small>
              {doubts.filter((d) => d.status === 'PENDIENTE').length} pendientes de respuesta
            </small>
          </div>
          <div className="kpi-box">
            <span className="mono-label">USUARIOS DEL SISTEMA</span>
            <strong className="kpi-box__val">{users.length}</strong>
            <small>Administradores, técnicos y clientes</small>
          </div>
          <div className="kpi-box">
            <span className="mono-label">TICKETS DE SOPORTE</span>
            <strong className="kpi-box__val">{metrics?.totalTickets ?? 2}</strong>
            <small>{metrics?.openTickets ?? 1} en atención activa</small>
          </div>
        </div>

        {/* Main Admin Tabs */}
        <div className="portal-tabs" role="tablist" aria-label="Secciones de administración">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'clients'}
            className={`portal-tab ${activeTab === 'clients' ? 'portal-tab--active' : ''}`}
            onClick={() => setActiveTab('clients')}
          >
            01 // Clientes y su Expediente ({clients.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'doubts'}
            className={`portal-tab ${activeTab === 'doubts' ? 'portal-tab--active' : ''}`}
            onClick={() => setActiveTab('doubts')}
          >
            02 // Dudas y Consultas de Clientes ({doubts.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'users'}
            className={`portal-tab ${activeTab === 'users' ? 'portal-tab--active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            03 // Crear o Eliminar Usuarios ({users.length})
          </button>
        </div>

        {/* TAB 1: CLIENTS & THEIR DOUBTS/TICKETS */}
        {activeTab === 'clients' && (
          <div className="tickets-layout">
            <div className="tech-card">
              <div className="tech-card__header">
                <span className="mono-label">REGISTRAR NUEVO CLIENTE</span>
                <span className="tag tag--teal">PADRÓN VMS</span>
              </div>
              <form onSubmit={handleCreateClient}>
                <div className="form-field">
                  <label htmlFor="cli-name">Nombre del contacto *</label>
                  <input
                    id="cli-name"
                    type="text"
                    required
                    placeholder="Ej. Ing. Carlos Mendoza"
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="cli-company">Empresa o institución *</label>
                  <input
                    id="cli-company"
                    type="text"
                    required
                    placeholder="Ej. Grupo Hotelero Costa"
                    value={cCompany}
                    onChange={(e) => setCCompany(e.target.value)}
                  />
                </div>
                <div className="form-row-2">
                  <div className="form-field">
                    <label htmlFor="cli-email">Correo electrónico *</label>
                    <input
                      id="cli-email"
                      type="email"
                      required
                      placeholder="cmendoza@empresa.mx"
                      value={cEmail}
                      onChange={(e) => setCEmail(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="cli-phone">Teléfono</label>
                    <input
                      id="cli-phone"
                      type="text"
                      placeholder="+52 954 000 0000"
                      value={cPhone}
                      onChange={(e) => setCPhone(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="cli-zone">Zona de cobertura</label>
                  <select
                    id="cli-zone"
                    value={cZoneId}
                    onChange={(e) => setCZoneId(e.target.value)}
                  >
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="cli-plan">Servicio o póliza contratada</label>
                  <input
                    id="cli-plan"
                    type="text"
                    value={cPlan}
                    onChange={(e) => setCPlan(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn--primary btn--full">
                  Agregar Cliente al Directorio
                </button>
              </form>
            </div>

            <div className="ticket-list">
              <div className="tech-card__header">
                <span className="mono-label">
                  DIRECTORIO DE CLIENTES (HAZ CLIC PARA VER SUS DUDAS Y REPORTES)
                </span>
                <span className="tag">{clients.length} REGISTRADOS</span>
              </div>

              {clients.map((cli) => {
                const isSelected = selectedClient?.id === cli.id
                return (
                  <article key={cli.id} className="ticket-card">
                    <div className="ticket-card__top">
                      <span className="mono-code">
                        {cli.code} · {cli.company}
                      </span>
                      <span
                        className={`tag ${
                          cli.status === 'ACTIVO' ? 'tag--teal' : 'tag--amber'
                        }`}
                      >
                        {cli.status}
                      </span>
                    </div>

                    <h3 style={{ marginBottom: '4px' }}>{cli.name}</h3>
                    <p style={{ margin: '0 0 8px', fontSize: '0.9rem', color: 'var(--muted)' }}>
                      <strong>Servicio:</strong> {cli.servicePlan}
                    </p>

                    <div className="ticket-card__meta">
                      <span>
                        <strong>Correo:</strong> {cli.email}
                      </span>
                      <span>
                        <strong>Teléfono:</strong> {cli.phone}
                      </span>
                      <span>
                        <strong>Zona:</strong> {cli.zoneName}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '10px',
                        paddingTop: '12px',
                        borderTop: '1px dashed var(--border)',
                      }}
                    >
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <span className="tag">
                          {cli.doubtCount || 0} Dudas / Consultas
                        </span>
                        <span className="tag">
                          {cli.ticketCount || 0} Tickets de Soporte
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          className="btn btn--outline btn--sm"
                          onClick={() =>
                            setSelectedClient(isSelected ? null : cli)
                          }
                        >
                          {isSelected ? 'Ocultar Expediente' : 'Ver Dudas y Tickets'}
                        </button>
                        <a
                          href={`mailto:${cli.email}`}
                          className="btn btn--outline btn--sm"
                        >
                          <IconMail /> Correo
                        </a>
                      </div>
                    </div>

                    {isSelected && (
                      <div className="ticket-history" style={{ marginTop: '14px' }}>
                        <span className="mono-label">
                          DUDAS Y CONSULTAS DE {cli.name.toUpperCase()}:
                        </span>
                        {cli.doubts?.length > 0 ? (
                          cli.doubts.map((d) => (
                            <div
                              key={d.id}
                              style={{
                                padding: '10px',
                                background: 'var(--alt)',
                                border: '1px solid var(--border)',
                                marginBottom: '8px',
                              }}
                            >
                              <strong>
                                [{d.code} · {d.status}] {d.serviceTitle}:
                              </strong>{' '}
                              “{d.question}”
                              {d.answer && (
                                <div style={{ marginTop: '4px', color: 'var(--accent)' }}>
                                  <strong>Respuesta enviada:</strong> {d.answer}
                                </div>
                              )}
                            </div>
                          ))
                        ) : (
                          <p style={{ margin: '4px 0 10px' }}>
                            Sin dudas registradas para este cliente.
                          </p>
                        )}

                        <span className="mono-label" style={{ marginTop: '10px' }}>
                          TICKETS DE SOPORTE DE {cli.name.toUpperCase()}:
                        </span>
                        {cli.tickets?.length > 0 ? (
                          cli.tickets.map((t) => (
                            <div
                              key={t.id}
                              style={{
                                padding: '10px',
                                background: 'var(--alt)',
                                border: '1px solid var(--border)',
                                marginBottom: '6px',
                              }}
                            >
                              <strong>
                                [{t.code} · {t.status}]
                              </strong>{' '}
                              {t.title} — Técnico: {t.assignedTechName}
                            </div>
                          ))
                        ) : (
                          <p style={{ margin: '4px 0 0' }}>
                            Sin tickets activos para este cliente.
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          </div>
        )}

        {/* TAB 2: DOUBTS / CONSULTAS */}
        {activeTab === 'doubts' && (
          <div className="tickets-layout">
            <div className="tech-card">
              <div className="tech-card__header">
                <span className="mono-label">REGISTRAR DUDA O CONSULTA MANUALMENTE</span>
                <span className="tag">ATENCIÓN</span>
              </div>
              <form onSubmit={handleCreateDoubt}>
                <div className="form-field">
                  <label htmlFor="dbt-client">Nombre del cliente *</label>
                  <input
                    id="dbt-client"
                    type="text"
                    required
                    placeholder="Ej. Alicia Díaz"
                    value={newDoubtClient}
                    onChange={(e) => setNewDoubtClient(e.target.value)}
                  />
                </div>
                <div className="form-row-2">
                  <div className="form-field">
                    <label htmlFor="dbt-company">Empresa</label>
                    <input
                      id="dbt-company"
                      type="text"
                      placeholder="Ej. DVT"
                      value={newDoubtCompany}
                      onChange={(e) => setNewDoubtCompany(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="dbt-email">Correo electrónico</label>
                    <input
                      id="dbt-email"
                      type="email"
                      placeholder="cliente@empresa.mx"
                      value={newDoubtEmail}
                      onChange={(e) => setNewDoubtEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="dbt-service">Servicio relacionado</label>
                  <select
                    id="dbt-service"
                    value={newDoubtService}
                    onChange={(e) => setNewDoubtService(e.target.value)}
                  >
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="dbt-question">Pregunta o duda del cliente *</label>
                  <textarea
                    id="dbt-question"
                    rows="3"
                    required
                    placeholder="Escribe la duda recibida por llamada, WhatsApp o formulario web..."
                    value={newDoubtQuestion}
                    onChange={(e) => setNewDoubtQuestion(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn--primary btn--full">
                  Registrar Duda en Panel
                </button>
              </form>
            </div>

            <div className="ticket-list">
              <div className="tech-card__header">
                <span className="mono-label">TODAS LAS DUDAS Y CONSULTAS RECIBIDAS</span>
                <select
                  aria-label="Filtrar dudas por estado"
                  value={doubtFilter}
                  onChange={(e) => setDoubtFilter(e.target.value)}
                  className="btn btn--outline btn--sm"
                >
                  <option value="">Todas ({doubts.length})</option>
                  <option value="PENDIENTE">
                    Pendientes ({doubts.filter((d) => d.status === 'PENDIENTE').length})
                  </option>
                  <option value="RESPONDIDA">
                    Respondidas ({doubts.filter((d) => d.status === 'RESPONDIDA').length})
                  </option>
                </select>
              </div>

              {filteredDoubts.map((d) => (
                <article key={d.id} className="ticket-card">
                  <div className="ticket-card__top">
                    <span className="mono-code">
                      {d.code} · {d.serviceTitle}
                    </span>
                    <span
                      className={`tag ${
                        d.status === 'RESPONDIDA' ? 'tag--teal' : 'tag--amber'
                      }`}
                    >
                      {d.status}
                    </span>
                  </div>

                  <h3 style={{ marginBottom: '4px' }}>
                    {d.clientName}{' '}
                    <span style={{ fontWeight: 400, color: 'var(--muted)', fontSize: '0.95rem' }}>
                      ({d.company})
                    </span>
                  </h3>

                  <p
                    style={{
                      background: 'var(--alt)',
                      padding: '12px 14px',
                      borderLeft: '4px solid var(--vms-green)',
                      margin: '10px 0',
                    }}
                  >
                    “{d.question}”
                  </p>

                  <div className="ticket-card__meta">
                    <span>
                      <strong>Correo:</strong> {d.email}
                    </span>
                    <span>
                      <strong>Teléfono:</strong> {d.phone}
                    </span>
                    <span>
                      <strong>Fecha:</strong>{' '}
                      {new Date(d.createdAt).toLocaleDateString('es-MX')}
                    </span>
                  </div>

                  {d.answer && (
                    <div
                      style={{
                        padding: '10px 12px',
                        background: '#f4fce8',
                        border: '1px solid var(--vms-green)',
                        marginBottom: '10px',
                        fontSize: '0.88rem',
                      }}
                    >
                      <strong>Respuesta de V Microsistemas:</strong> {d.answer}
                    </div>
                  )}

                  <div className="ticket-history">
                    <span className="mono-label">RESPONDER O ACTUALIZAR CONSULTA:</span>
                    <div
                      style={{
                        display: 'flex',
                        gap: '8px',
                        flexWrap: 'wrap',
                        marginTop: '6px',
                      }}
                    >
                      <input
                        type="text"
                        placeholder="Escribe la respuesta para el cliente..."
                        value={
                          answerText[d.id] !== undefined
                            ? answerText[d.id]
                            : d.answer || ''
                        }
                        onChange={(e) =>
                          setAnswerText((prev) => ({
                            ...prev,
                            [d.id]: e.target.value,
                          }))
                        }
                        style={{
                          flex: 1,
                          padding: '8px 10px',
                          border: '1.5px solid var(--border-strong)',
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() => handleAnswerDoubt(d.id, 'RESPONDIDA')}
                      >
                        <IconCheck /> Guardar Respuesta
                      </button>
                      <a
                        href={`https://wa.me/${brand.phone}?text=${encodeURIComponent(
                          `Hola ${d.clientName}, respecto a tu consulta (${d.code}) en ${brand.name}: ${
                            answerText[d.id] || d.answer || ''
                          }`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--outline btn--sm"
                      >
                        <IconWhatsApp /> WhatsApp
                      </a>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={() => handleDeleteDoubt(d.id)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: CREATE OR DELETE USERS */}
        {activeTab === 'users' && (
          <div className="tickets-layout">
            <div className="tech-card">
              <div className="tech-card__header">
                <span className="mono-label">CREAR NUEVO USUARIO</span>
                <span className="tag tag--teal">ALTA DE CUENTA</span>
              </div>
              <form onSubmit={handleCreateUser}>
                <div className="form-row-2">
                  <div className="form-field">
                    <label htmlFor="usr-name">Nombre(s) *</label>
                    <input
                      id="usr-name"
                      type="text"
                      required
                      placeholder="Ej. Carlos"
                      value={uName}
                      onChange={(e) => setUName(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="usr-lastname">Apellidos</label>
                    <input
                      id="usr-lastname"
                      type="text"
                      placeholder="Ej. Mendoza"
                      value={uLastname}
                      onChange={(e) => setULastname(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-field">
                    <label htmlFor="usr-username">Nombre de usuario</label>
                    <input
                      id="usr-username"
                      type="text"
                      placeholder="Ej. cmendoza"
                      value={uUsername}
                      onChange={(e) => setUUsername(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="usr-number">Teléfono</label>
                    <input
                      id="usr-number"
                      type="tel"
                      placeholder="9545599291"
                      value={uNumber}
                      onChange={(e) => setUNumber(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="usr-email">Correo electrónico *</label>
                  <input
                    id="usr-email"
                    type="email"
                    required
                    placeholder="usuario@empresa.mx"
                    value={uEmail}
                    onChange={(e) => setUEmail(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="usr-role">Perfil / Rol en el sistema *</label>
                  <select
                    id="usr-role"
                    value={uRole}
                    onChange={(e) => setURole(e.target.value)}
                  >
                    <option value="user">Cliente (user)</option>
                    <option value="employee">Técnico / Operador (employee)</option>
                    <option value="admin">Administrador (admin)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn btn--primary btn--full"
                  disabled={creatingUser}
                >
                  {creatingUser ? 'Creando usuario…' : 'Crear Usuario'}
                </button>
              </form>
            </div>

            <div className="ticket-list">
              <div className="tech-card__header">
                <span className="mono-label">USUARIOS REGISTRADOS EN EL SISTEMA</span>
                <select
                  aria-label="Filtrar usuarios por perfil"
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="btn btn--outline btn--sm"
                >
                  <option value="">Todos los perfiles ({users.length})</option>
                  <option value="admin">Administradores</option>
                  <option value="employee">Técnicos / Operadores</option>
                  <option value="user">Clientes</option>
                </select>
              </div>

              {filteredUsers.map((usr) => (
                <article key={usr.id} className="ticket-card">
                  <div className="ticket-card__top">
                    <span className="mono-code">@{usr.username}</span>
                    <span
                      className={`tag ${
                        usr.user_rol === 'admin'
                          ? 'tag--teal'
                          : usr.user_rol === 'employee'
                          ? 'tag--amber'
                          : ''
                      }`}
                    >
                      {roleLabel(usr.user_rol)}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <h3 style={{ marginBottom: '2px' }}>
                        {usr.name} {usr.lastname}
                      </h3>
                      <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted)' }}>
                        {usr.email} · Tel: {usr.number || '—'}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      onClick={() => handleDeleteUser(usr)}
                      aria-label={`Eliminar usuario ${usr.name} ${usr.lastname}`}
                    >
                      Eliminar Usuario
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
