import { useEffect, useState, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { io } from 'socket.io-client'
import L from 'leaflet'
import { useAuth } from '../context/AuthContext'
import { brand, services } from '../data/content'
import {
  ServiceIcon,
  IconLogOut,
  IconWhatsApp,
  IconMail,
  IconCheck,
} from '../components/Icons'

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')

function InfrastructureLeafletMap({ zones, links, tickets, selectedZoneId }) {
  const mapContainerRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const layerGroupRef = useRef(null)

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return

    const map = L.map(mapContainerRef.current, {
      center: [16.55, -96.75],
      zoom: 8,
      scrollWheelZoom: false,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors · VMS Connect GIS',
      maxZoom: 18,
    }).addTo(map)

    layerGroupRef.current = L.layerGroup().addTo(map)
    mapInstanceRef.current = map

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapInstanceRef.current
    const group = layerGroupRef.current
    if (!map || !group) return

    group.clearLayers()

    zones.forEach((z) => {
      if (!z.center) return
      L.circle([z.center.lat, z.center.lng], {
        radius: (z.radiusKm || 35) * 1000,
        color: '#0d9488',
        fillColor: '#14b8a6',
        fillOpacity: 0.08,
        weight: 1.5,
        dashArray: '4 4',
      })
        .bindPopup(`<strong>Zona: ${z.name}</strong><br/>Código: ${z.code}`)
        .addTo(group)
    })

    links.forEach((lk) => {
      if (!lk.coordinates) return
      const color =
        lk.status === 'OPERATIVO'
          ? '#14b8a6'
          : lk.status === 'DEGRADADO'
          ? '#f59e0b'
          : '#ef4444'

      L.circleMarker([lk.coordinates.lat, lk.coordinates.lng], {
        radius: 9,
        fillColor: color,
        color: '#0b111e',
        weight: 2,
        fillOpacity: 0.95,
      })
        .bindPopup(
          `<strong>${lk.name}</strong><br/>Código: ${lk.code}<br/>Estado: <b>${lk.status}</b><br/>Frecuencia: ${lk.frequencyGhz}<br/>Latencia: ${lk.latencyMs} ms · ${lk.throughputMbps} Mbps`
        )
        .addTo(group)
    })

    tickets.forEach((tk) => {
      if (!tk.coordinates || tk.status === 'RESUELTO') return
      L.circleMarker([tk.coordinates.lat + 0.015, tk.coordinates.lng + 0.015], {
        radius: 6,
        fillColor: '#dc2626',
        color: '#ffffff',
        weight: 1.5,
        fillOpacity: 0.9,
      })
        .bindPopup(
          `<strong>Ticket ${tk.code} (${tk.status})</strong><br/>${tk.title}<br/>Técnico: ${tk.assignedTechName}`
        )
        .addTo(group)
    })

    if (selectedZoneId) {
      const targetZone = zones.find((z) => z.id === selectedZoneId)
      if (targetZone?.center) {
        map.setView([targetZone.center.lat, targetZone.center.lng], 10)
      }
    }
  }, [zones, links, tickets, selectedZoneId])

  return (
    <div
      ref={mapContainerRef}
      className="leaflet-map-box"
      aria-label="Mapa de geolocalización de torres, enlaces de microondas y clientes"
    />
  )
}

export default function Dashboard() {
  const { user, session, logout, refreshSession, fetchProfileRecord } = useAuth()
  const [activeTab, setActiveTab] = useState('tickets') // 'tickets' | 'map' | 'notifications' | 'catalog'
  const [roleView, setRoleView] = useState('cliente') // 'cliente' | 'tecnico' | 'admin'
  const [profile, setProfile] = useState(null)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [refreshStatus, setRefreshStatus] = useState('')
  const [socketConnected, setSocketConnected] = useState(false)
  const [realtimeBanner, setRealtimeBanner] = useState('')

  // Operational state from backend
  const [zones, setZones] = useState([])
  const [links, setLinks] = useState([])
  const [tickets, setTickets] = useState([])
  const [notifications, setNotifications] = useState([])
  const [metrics, setMetrics] = useState(null)
  const [selectedZoneFilter, setSelectedZoneFilter] = useState('')

  // New Ticket form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('ENLACE_MICROONDAS')
  const [priority, setPriority] = useState('ALTA')
  const [zoneId, setZoneId] = useState('zone-costa')
  const [linkId, setLinkId] = useState('link-rmo-02')
  const [evidenceDataUrl, setEvidenceDataUrl] = useState('')
  const [evidenceCaption, setEvidenceCaption] = useState('')
  const [creatingTicket, setCreatingTicket] = useState(false)

  // Rating & status update feedback
  const [ratingComment, setRatingComment] = useState({})
  const [techNote, setTechNote] = useState({})

  const authHeaders = useCallback(() => {
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session?.access_token || ''}`,
    }
  }, [session])

  const loadOperationalData = useCallback(async () => {
    try {
      const [zonesRes, linksRes, ticketsRes, notifRes] = await Promise.all([
        fetch(`${API_BASE}/zones`),
        fetch(`${API_BASE}/links`),
        fetch(`${API_BASE}/tickets`, { headers: authHeaders() }),
        fetch(`${API_BASE}/notifications`, { headers: authHeaders() }),
      ])

      if (zonesRes.ok) {
        const zData = await zonesRes.json()
        setZones(zData.zones || [])
      }
      if (linksRes.ok) {
        const lData = await linksRes.json()
        setLinks(lData.links || [])
        if (lData.metrics) setMetrics(lData.metrics)
      }
      if (ticketsRes.ok) {
        const tData = await ticketsRes.json()
        setTickets(tData.tickets || [])
        if (tData.metrics) setMetrics(tData.metrics)
      }
      if (notifRes.ok) {
        const nData = await notifRes.json()
        setNotifications(nData.notifications || [])
      }
    } catch {
      // Handled gracefully if backend is unreachable
    }
  }, [authHeaders])

  useEffect(() => {
    let active = true
    async function load() {
      setLoadingProfile(true)
      const [prof] = await Promise.all([
        fetchProfileRecord(),
        loadOperationalData(),
      ])
      if (active) {
        setProfile(prof)
        if (prof?.user_rol === 'admin') setRoleView('admin')
        else if (prof?.user_rol === 'employee') setRoleView('tecnico')
        setLoadingProfile(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [fetchProfileRecord, loadOperationalData])

  // Real-time Socket.IO connection
  useEffect(() => {
    const socket = io(API_BASE, {
      auth: { token: session?.access_token },
      transports: ['websocket', 'polling'],
    })

    socket.on('connect', () => setSocketConnected(true))
    socket.on('disconnect', () => setSocketConnected(false))

    socket.on('ticket:created', (payload) => {
      if (payload?.ticket) {
        setTickets((prev) => {
          const exists = prev.some((t) => t.id === payload.ticket.id)
          return exists ? prev : [payload.ticket, ...prev]
        })
        setRealtimeBanner(
          `[WebSocket] Nuevo ticket ${payload.ticket.code} asignado a ${payload.ticket.assignedTechName}`
        )
      }
      if (payload?.notification) {
        setNotifications((prev) => [payload.notification, ...prev])
      }
    })

    socket.on('ticket:updated', (payload) => {
      if (payload?.ticket) {
        setTickets((prev) =>
          prev.map((t) => (t.id === payload.ticket.id ? payload.ticket : t))
        )
        setRealtimeBanner(
          `[WebSocket] Ticket ${payload.ticket.code} actualizado a estado: ${payload.ticket.status}`
        )
      }
      if (payload?.notification) {
        setNotifications((prev) => [payload.notification, ...prev])
      }
    })

    socket.on('link:updated', (payload) => {
      if (payload?.link) {
        setLinks((prev) =>
          prev.map((l) => (l.id === payload.link.id ? payload.link : l))
        )
        setRealtimeBanner(
          `[WebSocket] Enlace ${payload.link.code} cambió a estado: ${payload.link.status}`
        )
      }
    })

    return () => {
      socket.disconnect()
    }
  }, [session?.access_token])

  function handlePhotoFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEvidenceDataUrl(reader.result)
        if (!evidenceCaption) setEvidenceCaption(file.name)
      }
    }
    reader.readAsDataURL(file)
  }

  async function handleCreateTicket(e) {
    e.preventDefault()
    if (!title.trim() || !description.trim()) return
    setCreatingTicket(true)
    try {
      const res = await fetch(`${API_BASE}/tickets`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          title,
          description,
          category,
          priority,
          zoneId,
          linkId,
          clientName: user?.email?.split('@')[0],
          clientEmail: user?.email,
          evidenceDataUrl: evidenceDataUrl || undefined,
          evidenceCaption: evidenceCaption || undefined,
        }),
      })
      if (res.ok) {
        setTitle('')
        setDescription('')
        setEvidenceDataUrl('')
        setEvidenceCaption('')
        await loadOperationalData()
      }
    } finally {
      setCreatingTicket(false)
    }
  }

  async function handleUpdateTicketStatus(ticketId, nextStatus) {
    const note = techNote[ticketId] || `Actualizado a ${nextStatus} desde consola VMS Connect.`
    const res = await fetch(`${API_BASE}/tickets/${ticketId}/status`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({
        status: nextStatus,
        resolutionNotes: note,
      }),
    })
    if (res.ok) {
      await loadOperationalData()
    }
  }

  async function handleRateTicket(ticketId, score) {
    const comment = ratingComment[ticketId] || 'Servicio verificado y confirmado por el cliente.'
    const res = await fetch(`${API_BASE}/tickets/${ticketId}/rating`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ score, comment }),
    })
    if (res.ok) {
      await loadOperationalData()
    }
  }

  async function handleUpdateLinkStatus(lkId, status) {
    const res = await fetch(`${API_BASE}/links/${lkId}/status`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      await loadOperationalData()
    }
  }

  async function handleManualRefresh() {
    setRefreshStatus('Renovando token…')
    const updated = await refreshSession()
    if (updated) {
      setRefreshStatus('Sesión renovada correctamente.')
    } else {
      setRefreshStatus('No fue posible renovar la sesión.')
    }
    setTimeout(() => setRefreshStatus(''), 4000)
  }

  const filteredTickets = tickets.filter((t) => {
    if (selectedZoneFilter && t.zoneId !== selectedZoneFilter) return false
    return true
  })

  return (
    <section className="dashboard section">
      <div className="container">
        <motion.div
          className="dashboard__header"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div>
            <div className="mono-badge">
              <span
                className={`status-led ${socketConnected ? '' : 'status-led--amber'}`}
                aria-hidden="true"
              />
              <span>
                VMS CONNECT NOC // {socketConnected ? 'WEBSOCKET EN TIEMPO REAL ACTIVO' : 'CONECTANDO CANAL'}
              </span>
            </div>
            <h1 className="dashboard__title">Centro de Operaciones y Soporte {brand.name}</h1>
            <p className="dashboard__subtitle">
              Sesión: <strong>{user?.email}</strong> · Rol RLS:{' '}
              <strong>{loadingProfile ? 'Verificando…' : profile?.user_rol || 'Cliente'}</strong>
            </p>
          </div>
          <div className="dashboard__actions">
            <select
              aria-label="Cambiar vista operativa por rol"
              value={roleView}
              onChange={(e) => setRoleView(e.target.value)}
              className="btn btn--outline btn--sm"
            >
              <option value="cliente">Vista: Cliente (Reportes y Calificación)</option>
              <option value="tecnico">Vista: Técnico / Operador (Gestión por Zona)</option>
              <option value="admin">Vista: Administrador (Infraestructura Global)</option>
            </select>
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={handleManualRefresh}
            >
              Renovar JWT
            </button>
            <button
              type="button"
              className="btn btn--danger btn--sm"
              onClick={logout}
            >
              <IconLogOut /> Cerrar sesión
            </button>
          </div>
        </motion.div>

        {refreshStatus && (
          <div className="alert alert--success" role="status">
            {refreshStatus}
          </div>
        )}

        {realtimeBanner && (
          <div className="alert alert--success" role="status">
            <strong>Evento en tiempo real:</strong> {realtimeBanner}
          </div>
        )}

        {/* KPI Telemetry Strip */}
        <div className="kpi-strip">
          <div className="kpi-box">
            <span className="mono-label">TICKETS REGISTRADOS</span>
            <strong className="kpi-box__val">{metrics?.totalTickets ?? tickets.length}</strong>
            <small>{metrics?.openTickets ?? 1} abiertos en seguimiento</small>
          </div>
          <div className="kpi-box">
            <span className="mono-label">TORRES Y ENLACES</span>
            <strong className="kpi-box__val">
              {metrics?.operationalLinks ?? 3} / {metrics?.totalLinks ?? links.length}
            </strong>
            <small>Enlaces operativos en tiempo real</small>
          </div>
          <div className="kpi-box">
            <span className="mono-label">ZONAS DE COBERTURA</span>
            <strong className="kpi-box__val">{zones.length || 3}</strong>
            <small>Asignación automática con balanceo</small>
          </div>
          <div className="kpi-box">
            <span className="mono-label">CALIFICACIÓN SERVICIO</span>
            <strong className="kpi-box__val">{metrics?.avgRating ?? '5.0'} ★</strong>
            <small>{notifications.length} notificaciones de correo enviadas</small>
          </div>
        </div>

        {/* Navigation Tabs for Proposal Modules */}
        <div className="portal-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tickets'}
            className={`portal-tab ${activeTab === 'tickets' ? 'portal-tab--active' : ''}`}
            onClick={() => setActiveTab('tickets')}
          >
            01 // Tickets, Evidencia Fotográfica y Calificación ({tickets.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'map'}
            className={`portal-tab ${activeTab === 'map' ? 'portal-tab--active' : ''}`}
            onClick={() => setActiveTab('map')}
          >
            02 // Mapa GIS de Torres, Enlaces y Zonas ({links.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'notifications'}
            className={`portal-tab ${activeTab === 'notifications' ? 'portal-tab--active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            03 // Bitácora de Correos Automáticos ({notifications.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'catalog'}
            className={`portal-tab ${activeTab === 'catalog' ? 'portal-tab--active' : ''}`}
            onClick={() => setActiveTab('catalog')}
          >
            04 // Catálogo de Pólizas y Servicios
          </button>
        </div>

        {activeTab === 'tickets' && (
          <div className="tickets-layout">
            <div className="tech-card">
              <div className="tech-card__header">
                <span className="mono-label">NUEVO REPORTE DE FALLA O SOLICITUD</span>
                <span className="tag tag--amber">AUTO-ASIGNACIÓN POR ZONA</span>
              </div>
              <form onSubmit={handleCreateTicket}>
                <div className="form-field">
                  <label htmlFor="tkt-title">Título de la incidencia *</label>
                  <input
                    id="tkt-title"
                    type="text"
                    required
                    placeholder="Ej. Pérdida de enlace microondas o ajuste de firewall"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-field">
                    <label htmlFor="tkt-zone">Zona de cobertura</label>
                    <select
                      id="tkt-zone"
                      value={zoneId}
                      onChange={(e) => setZoneId(e.target.value)}
                    >
                      {zones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="tkt-link">Enlace / Torre asociada</label>
                    <select
                      id="tkt-link"
                      value={linkId}
                      onChange={(e) => setLinkId(e.target.value)}
                    >
                      {links.map((lk) => (
                        <option key={lk.id} value={lk.id}>
                          {lk.code} — {lk.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-field">
                    <label htmlFor="tkt-cat">Categoría técnica</label>
                    <select
                      id="tkt-cat"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option value="ENLACE_MICROONDAS">Enlace de Microondas / Torre</option>
                      <option value="SERVIDORES_LINUX_BSD">Servidores Linux / BSD / Firewall</option>
                      <option value="RUTEADORES_RED">Switches, Ruteadores y Rack</option>
                      <option value="DESARROLLO_WEB">Desarrollo Web / Plataforma</option>
                      <option value="DATA_SCIENCE">Data Science con Python</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="tkt-prio">Prioridad</label>
                    <select
                      id="tkt-prio"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                    >
                      <option value="ALTA">Alta (Afectación operativa)</option>
                      <option value="MEDIA">Media</option>
                      <option value="BAJA">Baja</option>
                    </select>
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="tkt-desc">Descripción técnica de la falla o solicitud *</label>
                  <textarea
                    id="tkt-desc"
                    rows="3"
                    required
                    placeholder="Describe síntomas, LEDs de equipo, pérdida de paquetes o requerimiento..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="tkt-photo">Evidencia fotográfica (instalación / incidencia)</label>
                  <input
                    id="tkt-photo"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoFileChange}
                  />
                  <input
                    type="text"
                    placeholder="Pie de foto o nota de evidencia (opcional)"
                    value={evidenceCaption}
                    onChange={(e) => setEvidenceCaption(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn--primary btn--full"
                  disabled={creatingTicket}
                >
                  {creatingTicket
                    ? 'Registrando y asignando técnico…'
                    : 'Registrar Ticket (Notifica por WebSocket y Correo)'}
                </button>
              </form>
            </div>

            <div className="ticket-list">
              <div className="tech-card__header">
                <span className="mono-label">SEGUIMIENTO EN TIEMPO REAL E HISTORIAL</span>
                <select
                  aria-label="Filtrar tickets por zona"
                  value={selectedZoneFilter}
                  onChange={(e) => setSelectedZoneFilter(e.target.value)}
                  className="btn btn--outline btn--sm"
                >
                  <option value="">Todas las zonas ({tickets.length})</option>
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.code}
                    </option>
                  ))}
                </select>
              </div>

              {filteredTickets.map((t) => (
                <article key={t.id} className="ticket-card">
                  <div className="ticket-card__top">
                    <span className="mono-code">
                      {t.code} · {t.category}
                    </span>
                    <span
                      className={`tag ${
                        t.status === 'RESUELTO'
                          ? 'tag--teal'
                          : t.status === 'EN PROCESO'
                          ? 'tag--amber'
                          : ''
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>

                  <h3>{t.title}</h3>
                  <p>{t.description}</p>

                  <div className="ticket-card__meta">
                    <span>
                      <strong>Zona:</strong> {t.zoneName}
                    </span>
                    <span>
                      <strong>Enlace:</strong> {t.linkName}
                    </span>
                    <span>
                      <strong>Técnico asignado:</strong> {t.assignedTechName}
                    </span>
                  </div>

                  {t.evidence?.length > 0 && (
                    <div>
                      <span className="mono-label">EVIDENCIA FOTOGRÁFICA ADJUNTA:</span>
                      <div className="ticket-evidence-grid">
                        {t.evidence.map((ev) => (
                          <figure key={ev.id} style={{ margin: 0 }}>
                            <img
                              src={ev.dataUrl}
                              alt={ev.caption}
                              loading="lazy"
                              className="ticket-evidence-thumb"
                            />
                            <figcaption style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                              {ev.caption}
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Technician / Admin Controls */}
                  {(roleView === 'tecnico' || roleView === 'admin') && (
                    <div className="ticket-history">
                      <span className="mono-label">ACCIONES DE TÉCNICO / OPERADOR:</span>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                        <input
                          type="text"
                          placeholder="Nota de diagnóstico o resolución..."
                          value={techNote[t.id] || ''}
                          onChange={(e) =>
                            setTechNote((prev) => ({ ...prev, [t.id]: e.target.value }))
                          }
                          style={{
                            flex: 1,
                            padding: '6px 10px',
                            borderRadius: '4px',
                            border: '1px solid var(--border)',
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn--outline btn--sm"
                          onClick={() => handleUpdateTicketStatus(t.id, 'EN PROCESO')}
                        >
                          Marcar EN PROCESO
                        </button>
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => handleUpdateTicketStatus(t.id, 'RESUELTO')}
                        >
                          Marcar RESUELTO
                        </button>
                        <button
                          type="button"
                          className="btn btn--danger btn--sm"
                          onClick={() => handleUpdateTicketStatus(t.id, 'CANCELADO')}
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Client Service Rating when Resolved */}
                  {t.status === 'RESUELTO' && (
                    <div className="ticket-history">
                      {t.rating ? (
                        <p style={{ margin: 0 }}>
                          <strong>Calificación del cliente:</strong> {'★'.repeat(t.rating.score)} (
                          {t.rating.score}/5) — “{t.rating.comment}”
                        </p>
                      ) : (
                        <div>
                          <span className="mono-label">
                            CONFIRMAR RESOLUCIÓN Y CALIFICAR SERVICIO:
                          </span>
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                            <input
                              type="text"
                              placeholder="Comentario sobre la atención recibida..."
                              value={ratingComment[t.id] || ''}
                              onChange={(e) =>
                                setRatingComment((prev) => ({ ...prev, [t.id]: e.target.value }))
                              }
                              style={{
                                flex: 1,
                                padding: '6px 10px',
                                borderRadius: '4px',
                                border: '1px solid var(--border)',
                              }}
                            />
                            {[5, 4, 3].map((stars) => (
                              <button
                                key={stars}
                                type="button"
                                className="btn btn--primary btn--sm"
                                onClick={() => handleRateTicket(t.id, stars)}
                              >
                                {stars} ★
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Lifecycle History */}
                  <div className="ticket-history">
                    <span className="mono-label">BITÁCORA DEL TICKET:</span>
                    {t.history?.map((h, i) => (
                      <div key={i}>
                        <strong>[{h.status}]</strong> {h.note}
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'map' && (
          <div className="map-layout">
            <div>
              <InfrastructureLeafletMap
                zones={zones}
                links={links}
                tickets={tickets}
                selectedZoneId={selectedZoneFilter}
              />
            </div>

            <div className="link-list">
              <div className="tech-card__header">
                <span className="mono-label">ESTADO DE TORRES Y ENLACES EN TIEMPO REAL</span>
                <select
                  aria-label="Enfocar zona en mapa"
                  value={selectedZoneFilter}
                  onChange={(e) => setSelectedZoneFilter(e.target.value)}
                  className="btn btn--outline btn--sm"
                >
                  <option value="">Ver todo Oaxaca</option>
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name}
                    </option>
                  ))}
                </select>
              </div>

              {links.map((lk) => (
                <div key={lk.id} className="link-item">
                  <div className="link-item__top">
                    <strong className="mono-code">{lk.code}</strong>
                    <span
                      className={`tag ${
                        lk.status === 'OPERATIVO'
                          ? 'tag--teal'
                          : lk.status === 'DEGRADADO'
                          ? 'tag--amber'
                          : 'tag--red'
                      }`}
                    >
                      {lk.status}
                    </span>
                  </div>
                  <strong>{lk.name}</strong>
                  <p style={{ fontSize: '0.82rem', color: 'var(--muted)', margin: '4px 0' }}>
                    {lk.frequencyGhz} · Throughput: {lk.throughputMbps} Mbps · Latencia:{' '}
                    {lk.latencyMs} ms · Cliente: {lk.clientName}
                  </p>
                  <div className="link-item__controls">
                    <button
                      type="button"
                      className="btn btn--outline btn--sm"
                      onClick={() => handleUpdateLinkStatus(lk.id, 'OPERATIVO')}
                    >
                      Simular OPERATIVO
                    </button>
                    <button
                      type="button"
                      className="btn btn--outline btn--sm"
                      onClick={() => handleUpdateLinkStatus(lk.id, 'DEGRADADO')}
                    >
                      Simular DEGRADADO
                    </button>
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      onClick={() => handleUpdateLinkStatus(lk.id, 'CAIDO')}
                    >
                      Simular CAÍDO
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="tech-card">
            <div className="tech-card__header">
              <span className="mono-label">
                NOTIFICACIONES AUTOMÁTICAS POR CORREO (NODEMAILER)
              </span>
              <span className="tag tag--teal">CICLO DE VIDA DE TICKETS</span>
            </div>
            {notifications.length === 0 ? (
              <p className="tech-card__body">
                Crea o actualiza el estado de un ticket para disparar notificaciones
                automáticas por correo electrónico.
              </p>
            ) : (
              <div className="ticket-list">
                {notifications.map((n) => (
                  <div key={n.id} className="ticket-card">
                    <div className="ticket-card__top">
                      <span className="mono-code">
                        {n.id} · Evento: {n.event}
                      </span>
                      <span className="tag">{n.deliveryMode}</span>
                    </div>
                    <strong>{n.subject}</strong>
                    <p style={{ fontSize: '0.84rem', color: 'var(--muted)', margin: '4px 0' }}>
                      Para: {n.to} · Enviado: {new Date(n.sentAt).toLocaleString('es-MX')}
                    </p>
                    <pre
                      style={{
                        background: 'var(--alt)',
                        padding: '10px',
                        borderRadius: '4px',
                        fontSize: '0.78rem',
                        whiteSpace: 'pre-wrap',
                        margin: 0,
                      }}
                    >
                      {n.previewText}
                    </pre>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'catalog' && (
          <div className="dashboard__catalog">
            <div className="dashboard__service-list">
              {services.map((srv) => (
                <div key={srv.id} className="dashboard-service">
                  <div className="dashboard-service__main">
                    <span className="service-icon-box">
                      <ServiceIcon name={srv.iconName} />
                    </span>
                    <div>
                      <div className="dashboard-service__title-row">
                        <h3>{srv.title}</h3>
                        <span className="mono-price">{srv.priceLabel}</span>
                      </div>
                      <p>{srv.text}</p>
                      <ul className="inline-checks">
                        {srv.includes.slice(0, 3).map((item) => (
                          <li key={item}>
                            <IconCheck /> {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="dashboard-service__cta">
                    <a
                      href={`https://wa.me/${brand.phone}?text=${encodeURIComponent(
                        `Hola ${brand.name}, soy ${user?.email} y deseo cotizar el servicio de ${srv.title} (${srv.priceLabel}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--primary"
                    >
                      <IconWhatsApp /> Solicitar por WhatsApp
                    </a>
                    <a
                      href={`mailto:${brand.email}?subject=${encodeURIComponent(
                        `Cotización Portal VMS - ${srv.title}`
                      )}`}
                      className="btn btn--outline"
                      style={{ marginLeft: '8px' }}
                    >
                      <IconMail /> Correo
                    </a>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '18px' }}>
              <Link to="/servicios" className="text-link">
                Ver desglose completo de precios y especificaciones →
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
