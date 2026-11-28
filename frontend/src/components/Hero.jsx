import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { slides, brand } from '../data/content'
import { IconArrowUpRight, IconWhatsApp } from './Icons'

function NetworkTopologyDiagram({ activeIndex, onSelectNode }) {
  const nodes = [
    { id: 0, x: 75, y: 65, label: 'RMO-CORE', sub: 'Telecom' },
    { id: 1, x: 240, y: 50, label: 'SW-L3-BGP', sub: 'Routing' },
    { id: 2, x: 395, y: 80, label: 'TORRE-PTP', sub: 'Microondas' },
    { id: 3, x: 105, y: 195, label: 'RACK-IDF', sub: 'Cat6A/FO' },
    { id: 4, x: 265, y: 185, label: 'NOC-LINUX', sub: 'Soporte/BSD' },
    { id: 5, x: 405, y: 210, label: 'PY-DATA', sub: 'Analytics' },
  ]

  const links = [
    [0, 1],
    [1, 2],
    [0, 3],
    [1, 4],
    [3, 4],
    [2, 5],
    [4, 5],
  ]

  return (
    <div className="topology-card" aria-label="Diagrama interactivo de topología de red V Microsistemas">
      <div className="topology-card__bar">
        <span className="mono-label">TOPOLOGÍA // VMS-BACKBONE-MX</span>
        <span className="topology-card__status">
          <span className="status-led" aria-hidden="true" /> ENLACE ESTABLE
        </span>
      </div>

      <svg
        className="topology-svg"
        viewBox="0 0 480 270"
        role="img"
        aria-label="Esquema de nodos interconectados: Telecomunicaciones, Switches, Torres, Racks, Soporte Linux y Data Science"
      >
        <defs>
          <pattern id="tech-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="rgba(148, 163, 184, 0.1)"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect width="480" height="270" fill="url(#tech-grid)" />

        {links.map(([a, b], idx) => {
          const na = nodes[a]
          const nb = nodes[b]
          const isHighlighted = activeIndex === a || activeIndex === b
          return (
            <g key={`${a}-${b}`}>
              <motion.line
                x1={na.x}
                y1={na.y}
                x2={nb.x}
                y2={nb.y}
                stroke={isHighlighted ? 'var(--accent)' : 'rgba(148, 163, 184, 0.28)'}
                strokeWidth={isHighlighted ? '2.2' : '1.25'}
                strokeDasharray={isHighlighted ? 'none' : '4 4'}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
              />
            </g>
          )
        })}

        {nodes.map((node) => {
          const isActive = activeIndex === node.id
          return (
            <g
              key={node.id}
              className="topology-node"
              transform={`translate(${node.x}, ${node.y})`}
              onClick={() => onSelectNode(node.id)}
              style={{ cursor: 'pointer' }}
            >
              {isActive && (
                <circle
                  r="26"
                  fill="rgba(245, 158, 11, 0.14)"
                  stroke="var(--accent)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              )}
              <circle
                r="16"
                fill={isActive ? 'var(--accent)' : '#111a2e'}
                stroke={isActive ? '#fff' : '#334155'}
                strokeWidth="1.75"
              />
              <text
                textAnchor="middle"
                dy="4"
                fill={isActive ? '#090d16' : '#e2e8f0'}
                fontSize="10"
                fontFamily="var(--font-mono)"
                fontWeight="700"
              >
                0{node.id + 1}
              </text>
              <rect
                x="-42"
                y="22"
                width="84"
                height="20"
                rx="3"
                fill="rgba(10, 15, 29, 0.9)"
                stroke={isActive ? 'var(--accent)' : 'rgba(148, 163, 184, 0.25)'}
                strokeWidth="1"
              />
              <text
                textAnchor="middle"
                y="35"
                fill={isActive ? 'var(--accent)' : '#cbd5e1'}
                fontSize="8.5"
                fontFamily="var(--font-mono)"
                fontWeight="600"
              >
                {node.label}
              </text>
            </g>
          )
        })}
      </svg>

      <div className="topology-card__footer">
        <div className="topology-telemetry">
          <span className="mono-label">NODO ACTIVO:</span>
          <strong className="mono-value">{slides[activeIndex].code}</strong>
        </div>
        <div className="topology-telemetry">
          <span className="mono-label">ESPECIFICACIÓN:</span>
          <span className="topology-metric">{slides[activeIndex].metric}</span>
        </div>
      </div>
    </div>
  )
}

export default function Hero() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    if (paused || shouldReduceMotion) return
    const id = setInterval(() => {
      setI((n) => (n + 1) % slides.length)
    }, 5500)
    return () => clearInterval(id)
  }, [paused, shouldReduceMotion])

  const s = slides[i]

  return (
    <section
      id="inicio"
      className="hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="container hero__grid">
        <div className="hero__content">
          <div className="mono-badge hero__badge">
            <span className="status-led" aria-hidden="true" />
            <span>INGENIERÍA EN TELECOMUNICACIONES, SERVIDORES Y DATOS</span>
          </div>

          <div className="hero__slide-stage" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={i}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.28 }}
              >
                <p className="hero__code">{s.code}</p>
                <h1 className="hero__title">{s.title}</h1>
                <p className="hero__text">{s.text}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="hero__cta">
            <Link to="/servicios" className="btn btn--primary">
              <span>Explorar servicios y tarifas</span>
              <IconArrowUpRight />
            </Link>
            <a
              href={`https://wa.me/${brand.phone}?text=${encodeURIComponent(
                `Hola ${brand.name}, me interesa solicitar una cotización sobre ${s.title}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--ghost-dark"
            >
              <IconWhatsApp />
              <span>Cotizar por WhatsApp</span>
            </a>
          </div>

          <div className="hero__controls">
            <div className="dots" role="tablist" aria-label="Selector de especialidades">
              {slides.map((sl, n) => (
                <button
                  key={sl.title}
                  type="button"
                  role="tab"
                  aria-selected={n === i}
                  aria-label={`Mostrar especialidad ${n + 1}: ${sl.title}`}
                  className={n === i ? 'dot dot--active' : 'dot'}
                  onClick={() => setI(n)}
                >
                  <span className="dot__index">0{n + 1}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="hero__visual">
          <NetworkTopologyDiagram activeIndex={i} onSelectNode={setI} />
        </div>
      </div>
    </section>
  )
}
