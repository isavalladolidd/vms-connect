import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { slides, brand } from '../data/content'
import { IconArrowUpRight, IconWhatsApp } from './Icons'

function TelemetrySchematic({ activeIndex, onSelectNode }) {
  const nodes = [
    { id: 0, x: 76, y: 78, code: 'N-01', label: 'RMO TELECOM', coords: '15.87°N 97.07°W' },
    { id: 1, x: 265, y: 58, code: 'N-02', label: 'BGP ROUTING L3', coords: '17.07°N 96.72°W' },
    { id: 2, x: 438, y: 92, code: 'N-03', label: 'TORRE PTP 5.8G', coords: '16.32°N 96.59°W' },
    { id: 3, x: 96, y: 230, code: 'N-04', label: 'RACK TIA-568', coords: 'CAT6A / SFP+' },
    { id: 4, x: 278, y: 214, code: 'N-05', label: 'NOC LINUX/BSD', coords: 'PF FIREWALL' },
    { id: 5, x: 442, y: 238, code: 'N-06', label: 'PYTHON DATA', coords: 'ETL PIPELINE' },
  ]

  const links = [
    { from: 0, to: 1, path: 'M 76 78 L 170 78 L 190 58 L 265 58' },
    { from: 1, to: 2, path: 'M 265 58 L 365 58 L 395 92 L 438 92' },
    { from: 0, to: 3, path: 'M 76 78 L 76 190 L 96 230' },
    { from: 1, to: 4, path: 'M 265 58 L 265 160 L 278 214' },
    { from: 3, to: 4, path: 'M 96 230 L 220 230 L 278 214' },
    { from: 2, to: 5, path: 'M 438 92 L 438 195 L 442 238' },
    { from: 4, to: 5, path: 'M 278 214 L 360 214 L 385 238 L 442 238' },
  ]

  return (
    <div className="cad-frame" aria-label="Esquema CAD interactivo de arquitectura de red">
      <div className="cad-frame__header">
        <div className="cad-frame__cell">
          <span className="cad-key">PLANO TÉCNICO</span>
          <strong className="cad-val">VMS-CAD-2026 // REV 4.2</strong>
        </div>
        <div className="cad-frame__cell">
          <span className="cad-key">ESTADO DE ENLACE</span>
          <strong className="cad-val cad-val--live">
            <span className="pulse-dot" /> EN LÍNEA · 99.98%
          </strong>
        </div>
      </div>

      <div className="cad-canvas-wrap">
        <span className="crosshair crosshair--tl" aria-hidden="true">+</span>
        <span className="crosshair crosshair--tr" aria-hidden="true">+</span>
        <span className="crosshair crosshair--bl" aria-hidden="true">+</span>
        <span className="crosshair crosshair--br" aria-hidden="true">+</span>

        <svg
          className="cad-svg"
          viewBox="0 0 530 310"
          role="img"
          aria-label="Diagrama de nodos de telecomunicaciones: RMO, Switches, Torres, Racks, Linux/BSD y Data Science"
        >
          <defs>
            <pattern id="cad-dots" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#d4d4d8" />
            </pattern>
            <pattern id="cad-major" width="100" height="100" patternUnits="userSpaceOnUse">
              <rect width="100" height="100" fill="url(#cad-dots)" />
              <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#e4e4e7" strokeWidth="1" />
            </pattern>
          </defs>

          <rect width="530" height="310" fill="url(#cad-major)" />

          {/* Technical radar sweep circle around active node */}
          <motion.circle
            cx={nodes[activeIndex].x}
            cy={nodes[activeIndex].y}
            r="44"
            fill="none"
            stroke="#ff4d00"
            strokeWidth="1"
            strokeDasharray="3 4"
            initial={false}
            animate={{
              cx: nodes[activeIndex].x,
              cy: nodes[activeIndex].y,
              rotate: 360,
            }}
            transition={{
              cx: { type: 'spring', stiffness: 220, damping: 26 },
              cy: { type: 'spring', stiffness: 220, damping: 26 },
              rotate: { duration: 18, repeat: Infinity, ease: 'linear' },
            }}
          />

          {/* Orthogonal PCB/CAD traces */}
          {links.map((lk, idx) => {
            const isHighlighted = activeIndex === lk.from || activeIndex === lk.to
            return (
              <g key={`${lk.from}-${lk.to}`}>
                <path
                  d={lk.path}
                  fill="none"
                  stroke={isHighlighted ? '#0a0a0c' : '#d4d4d8'}
                  strokeWidth={isHighlighted ? '2' : '1.25'}
                />
                {isHighlighted && (
                  <motion.path
                    d={lk.path}
                    fill="none"
                    stroke="#ff4d00"
                    strokeWidth="2.5"
                    strokeDasharray="8 140"
                    initial={{ strokeDashoffset: 148 }}
                    animate={{ strokeDashoffset: 0 }}
                    transition={{
                      duration: 1.6,
                      repeat: Infinity,
                      ease: 'linear',
                      delay: idx * 0.15,
                    }}
                  />
                )}
              </g>
            )
          })}

          {/* Interactive CAD nodes */}
          {nodes.map((node) => {
            const isActive = activeIndex === node.id
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => onSelectNode(node.id)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x="-18"
                  y="-18"
                  width="36"
                  height="36"
                  fill={isActive ? '#ff4d00' : '#ffffff'}
                  stroke="#0a0a0c"
                  strokeWidth={isActive ? '2' : '1.5'}
                />
                <text
                  textAnchor="middle"
                  dy="4"
                  fill={isActive ? '#ffffff' : '#0a0a0c'}
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                  fontWeight="700"
                >
                  0{node.id + 1}
                </text>

                {/* Label plate */}
                <g transform="translate(0, 28)">
                  <rect
                    x="-54"
                    y="0"
                    width="108"
                    height="30"
                    fill={isActive ? '#0a0a0c' : '#ffffff'}
                    stroke="#0a0a0c"
                    strokeWidth="1.2"
                  />
                  <text
                    textAnchor="middle"
                    y="13"
                    fill={isActive ? '#ffffff' : '#0a0a0c'}
                    fontSize="8.5"
                    fontFamily="var(--font-mono)"
                    fontWeight="700"
                  >
                    {node.label}
                  </text>
                  <text
                    textAnchor="middle"
                    y="24"
                    fill={isActive ? '#ff4d00' : '#71717a'}
                    fontSize="7.5"
                    fontFamily="var(--font-mono)"
                  >
                    {node.coords}
                  </text>
                </g>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Interactive Node Stepper Bar */}
      <div className="cad-stepper" role="tablist" aria-label="Seleccionar especialidad técnica">
        {slides.map((sl, n) => (
          <button
            key={sl.title}
            type="button"
            role="tab"
            aria-selected={n === activeIndex}
            className={`cad-step ${n === activeIndex ? 'cad-step--active' : ''}`}
            onClick={() => onSelectNode(n)}
          >
            <span className="cad-step__num">0{n + 1}</span>
            <span className="cad-step__name">{sl.title}</span>
          </button>
        ))}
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
    }, 5200)
    return () => clearInterval(id)
  }, [paused, shouldReduceMotion])

  const s = slides[i]

  return (
    <section
      id="inicio"
      className="hero-editorial"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Top live ticker bar */}
      <div className="telemetry-marquee" aria-hidden="true">
        <div className="telemetry-marquee__track">
          <span>V MICROSISTEMAS // DESDE EL AÑO 2000</span>
          <span>•</span>
          <span>ENLACES DE MICROONDAS PtP / PtMP</span>
          <span>•</span>
          <span>SERVIDORES LINUX &amp; OPENBSD / FREEBSD</span>
          <span>•</span>
          <span>CABLEADO ESTRUCTURADO TIA/EIA-568</span>
          <span>•</span>
          <span>DATA SCIENCE CON PYTHON</span>
          <span>•</span>
          <span>OAXACA &amp; SUR-SURESTE DE MÉXICO</span>
          <span>•</span>
          <span>V MICROSISTEMAS // DESDE EL AÑO 2000</span>
          <span>•</span>
          <span>ENLACES DE MICROONDAS PtP / PtMP</span>
          <span>•</span>
          <span>SERVIDORES LINUX &amp; OPENBSD / FREEBSD</span>
        </div>
      </div>

      <div className="container">
        <div className="hero-editorial__grid">
          <div className="hero-editorial__left">
            <div className="editorial-kicker">
              <span className="editorial-kicker__tag">ÍNDICE 0{i + 1} / 06</span>
              <span className="editorial-kicker__code">{s.code}</span>
            </div>

            <div className="hero-editorial__stage" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div
                  key={i}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -14 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h1 className="hero-editorial__title">
                    {s.title}
                    <span className="hero-editorial__serif"> — ingeniería sin compromisos.</span>
                  </h1>
                  <p className="hero-editorial__desc">{s.text}</p>
                  <div className="hero-editorial__spec">
                    <span className="mono-key">ESPECIFICACIÓN DE CAMPO:</span>
                    <strong>{s.metric}</strong>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="hero-editorial__actions">
              <Link to="/servicios" className="btn btn--primary">
                <span>Ver matriz de servicios y tarifas</span>
                <IconArrowUpRight />
              </Link>
              <a
                href={`https://wa.me/${brand.phone}?text=${encodeURIComponent(
                  `Hola ${brand.name}, me interesa solicitar una cotización sobre ${s.title}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--outline"
              >
                <IconWhatsApp />
                <span>Hablar con ingeniería</span>
              </a>
            </div>
          </div>

          <div className="hero-editorial__right">
            <TelemetrySchematic activeIndex={i} onSelectNode={setI} />
          </div>
        </div>
      </div>
    </section>
  )
}
