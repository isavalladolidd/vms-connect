export const brand = {
  name: 'V Microsistemas',
  tagline: 'Tomando la iniciativa.',
  email: 'ficovh@gmail.com',
  phone: '529545599291',
  phoneLabel: '+52 954 559 9291',
  // TODO: confirm with client - base operating region / office location details
  region: 'Oaxaca y Sur-Sureste de México',
  // TODO: confirm with client - standard support hours / SLA coverage
  schedule: 'Lun–Sáb 08:00–20:00 CST · Monitoreo NOC 24/7 en enlaces críticos',
}

export const nav = [
  { label: 'Inicio', href: '/#inicio', route: '/' },
  { label: 'Servicios y Tarifas', href: '/servicios', route: '/servicios' },
  { label: 'Soluciones', href: '/#soluciones', route: '/' },
  { label: 'Testimonios', href: '/#testimonios', route: '/' },
  { label: 'Clientes', href: '/#clientes', route: '/' },
  { label: 'Contacto', href: '/#contacto', route: '/' },
]

export const slides = [
  {
    code: 'SYS-01 // TELECOM',
    title: 'RMO Comunicaciones',
    text: 'Infraestructura de telecomunicaciones confiable para tu operación crítica en campo y ciudad.',
    metric: '99.9% disponibilidad objetivo en enlaces troncales',
  },
  {
    code: 'SYS-02 // ROUTING & SWITCHING',
    title: 'Switches y Routers',
    text: 'Equipos de red de capa 2 y capa 3 configurados, asegurados y mantenidos por especialistas.',
    metric: 'VLANs, BGP/OSPF, QoS y redundancia failover',
  },
  {
    code: 'SYS-03 // RADIOENLACES',
    title: 'Torres de comunicaciones',
    text: 'Enlaces inalámbricos de largo alcance punto a punto y multipunto para llegar donde otros no llegan.',
    metric: 'Estudios de línea de vista y montaje estructural',
  },
  {
    code: 'SYS-04 // DATA CENTER',
    title: 'Racks y cuartos de datos',
    text: 'Orden, cableado estructurado certificado, peinado de patches y escalabilidad en tu site.',
    metric: 'Estándares TIA/EIA-568 con etiquetado técnico',
  },
  {
    code: 'SYS-05 // NOC & RESPUESTA',
    title: 'Soporte de redes de datos',
    text: 'Monitoreo proactivo de latencia, tráfico y respuesta ágil en sitio o remota cuando más lo necesitas.',
    metric: 'Diagnóstico de capa física a capa de aplicación',
  },
  {
    code: 'SYS-06 // ANALÍTICA',
    title: 'Data Science en Python',
    text: 'Convertimos los datos operativos de tu organización en modelos, tableros y decisiones accionables.',
    metric: 'Pipelines automatizados, ETL y visualización',
  },
]

// All price figures below are placeholders.
// TODO: confirm with client - confirm starting prices, billing cadence, and scope tiers for each service.
export const services = [
  {
    id: 'redes-telecom',
    code: 'SRV-01',
    iconName: 'network',
    title: 'Redes e Infraestructura',
    shortTitle: 'Redes',
    badge: 'Infraestructura crítica',
    text: 'Cableado estructurado, fibra óptica, redes inalámbricas de largo alcance, servidores, ruteadores, Linux, BSD y firewalls.',
    // TODO: confirm with client - starting price for Redes & Infraestructura
    priceLabel: 'Desde $4,800 MXN',
    // TODO: confirm with client - price unit / billing note for Redes
    priceNote: '+ IVA por proyecto base o nodo certificado · Cotización a medida para enlaces de torre',
    placeholderNote: 'TODO: confirm with client (tarifa base de redes y póliza por nodo)',
    includes: [
      'Diseño e instalación de cableado estructurado Cat6/Cat6A y enlaces de fibra óptica',
      'Radioenlaces punto a punto (PtP) y punto a multipunto (PtMP) en torres de comunicaciones',
      'Configuración avanzada de switches, ruteadores, VLANs y balanceo de enlaces WAN',
      'Implementación y endurecimiento (hardening) de servidores y firewalls sobre Linux y FreeBSD/OpenBSD',
      'Memoria técnica, diagrama de topología y certificación de nodos instalados',
    ],
    tiers: [
      {
        name: 'Diagnóstico y Reordenamiento de Site',
        // TODO: confirm with client - tier 1 price for Redes
        price: 'Desde $4,800 MXN',
        desc: 'Auditoría física y lógica de rack, peinado de cableado, etiquetado y optimización de switch/router principal.',
      },
      {
        name: 'Enlace Inalámbrico / Fibra Empresarial',
        // TODO: confirm with client - tier 2 price for Redes
        price: 'Desde $14,500 MXN',
        desc: 'Estudio de línea de vista, alineación de antenas en torre o tendido de fibra, y puesta a punto de firewall.',
      },
      {
        name: 'Infraestructura Integral / Proyecto Llave en Mano',
        // TODO: confirm with client - tier 3 price for Redes
        price: 'Cotiza según alcance',
        desc: 'Para campus, dependencias gubernamentales, hoteles u operaciones industriales multi-sitio.',
      },
    ],
  },
  {
    id: 'desarrollo-web',
    code: 'SRV-02',
    iconName: 'code',
    title: 'Desarrollo Web y Plataformas',
    shortTitle: 'Desarrollo web',
    badge: 'Ingeniería de software',
    text: 'Sitios web estáticos y dinámicos, administradores de contenido, portales con autenticación y documentación técnica en línea.',
    // TODO: confirm with client - starting price for Desarrollo Web
    priceLabel: 'Desde $8,500 MXN',
    // TODO: confirm with client - price unit / billing note for Desarrollo Web
    priceNote: '+ IVA por proyecto · Incluye despliegue, SSL y capacitación de uso',
    placeholderNote: 'TODO: confirm with client (tarifa inicial de desarrollo web y portales dinámicos)',
    includes: [
      'Sitios institucionales de alto rendimiento, accesibles (WCAG AA) y optimizados para SEO técnico',
      'Aplicaciones web dinámicas con React, Node.js y bases de datos relacionales (PostgreSQL / Supabase)',
      'Administradores de contenido (CMS) a medida y portales de clientes con control de acceso por roles',
      'Sistemas de documentación técnica en línea para equipos de ingeniería y operación',
      'Configuración de servidores web, certificados TLS/SSL, respaldos y monitoreo de disponibilidad',
    ],
    tiers: [
      {
        name: 'Sitio Institucional / Landing Técnica',
        // TODO: confirm with client - tier 1 price for Desarrollo Web
        price: 'Desde $8,500 MXN',
        desc: 'Arquitectura rápida, diseño adaptable a móvil, formulario de contacto e integración con WhatsApp.',
      },
      {
        name: 'Portal Dinámico / CMS / Documentación',
        // TODO: confirm with client - tier 2 price for Desarrollo Web
        price: 'Desde $19,500 MXN',
        desc: 'Panel administrable, autenticación de usuarios, API propia y base de datos segura con RLS.',
      },
      {
        name: 'Sistema Empresarial a Medida',
        // TODO: confirm with client - tier 3 price for Desarrollo Web
        price: 'Cotiza según alcance',
        desc: 'Integración con sistemas internos, intranet operativa y flujos de trabajo personalizados.',
      },
    ],
  },
  {
    id: 'asesoria-linux-telecom',
    code: 'SRV-03',
    iconName: 'shield',
    title: 'Asesoría Técnica y Normativa',
    shortTitle: 'Asesoría',
    badge: 'Consultoría especializada',
    text: 'Todo sobre redes de comunicaciones, legislación vigente en telecomunicaciones y administración de servidores Linux/BSD.',
    // TODO: confirm with client - starting price for Asesoría
    priceLabel: 'Desde $2,400 MXN',
    // TODO: confirm with client - price unit / billing note for Asesoría
    priceNote: '+ IVA por sesión o dictamen · Pólizas mensuales disponibles',
    placeholderNote: 'TODO: confirm with client (tarifa por sesión/hora de asesoría y póliza mensual)',
    includes: [
      'Consultoría en arquitectura de redes de telecomunicaciones y selección de equipamiento sin bloqueo de proveedor',
      'Orientación sobre legislación y normatividad vigente en materia de telecomunicaciones en México',
      'Auditoría de seguridad perimetral, reglas de firewall (pf, nftables, iptables) y VPNs sitio a sitio',
      'Administración, migración y rescate de servidores críticos en entornos Linux y FreeBSD/OpenBSD',
      'Capacitación técnica práctica para personal interno de TI y administradores de red',
    ],
    tiers: [
      {
        name: 'Sesión de Diagnóstico / Consultoría Puntual',
        // TODO: confirm with client - tier 1 price for Asesoría
        price: 'Desde $2,400 MXN',
        desc: 'Revisión técnica remota o presencial de arquitectura, configuración de servidor o duda regulatoria.',
      },
      {
        name: 'Póliza Mensual de Soporte y Administración',
        // TODO: confirm with client - tier 2 price for Asesoría
        price: 'Desde $6,900 MXN / mes',
        desc: 'Mantenimiento preventivo, parches de seguridad en servidores Linux/BSD y soporte prioritario.',
      },
      {
        name: 'Auditoría y Dictamen Técnico Integral',
        // TODO: confirm with client - tier 3 price for Asesoría
        price: 'Cotiza según alcance',
        desc: 'Levantamiento completo de infraestructura, cumplimiento normativo y plan director de modernización.',
      },
    ],
  },
  {
    id: 'data-science-python',
    code: 'SRV-04',
    iconName: 'data',
    title: 'Data Science y Analítica en Python',
    shortTitle: 'Data Science',
    badge: 'Inteligencia de datos',
    text: 'Limpieza, modelado estadístico, automatización de reportes y ciencia de datos aplicada con Python para transformar datos en decisiones.',
    // TODO: confirm with client - starting price for Data Science en Python
    priceLabel: 'Desde $12,000 MXN',
    // TODO: confirm with client - price unit / billing note for Data Science
    priceNote: '+ IVA por proyecto o pipeline · Escalable según volumen y fuentes de datos',
    placeholderNote: 'TODO: confirm with client (tarifa base de proyectos Data Science con Python)',
    includes: [
      'Extracción, limpieza y transformación automatizada de datos (ETL) desde bases SQL, archivos o APIs',
      'Análisis exploratorio y modelos predictivos desarrollados en el ecosistema científico de Python',
      'Automatización de reportes operativos y financieros para eliminar procesos manuales en hojas de cálculo',
      'Visualización clara de indicadores clave (KPIs) y telemetría de red o negocio',
      'Entrega de código reproducible, documentado y desplegado en infraestructura propia o nube',
    ],
    tiers: [
      {
        name: 'Automatización de Reportes y ETL',
        // TODO: confirm with client - tier 1 price for Data Science
        price: 'Desde $12,000 MXN',
        desc: 'Scripts en Python para consolidar fuentes de datos y generar reportes ejecutivos automáticos.',
      },
      {
        name: 'Proyecto de Analítica y Tablero Interactivo',
        // TODO: confirm with client - tier 2 price for Data Science
        price: 'Desde $24,000 MXN',
        desc: 'Pipeline completo de datos, análisis estadístico y panel de consulta para toma de decisiones.',
      },
      {
        name: 'Modelado Avanzado e Integración Continua',
        // TODO: confirm with client - tier 3 price for Data Science
        price: 'Cotiza según alcance',
        desc: 'Soluciones a medida de aprendizaje automático, pronóstico de demanda o detección de anomalías.',
      },
    ],
  },
]

export const solutions = [
  {
    code: 'SOL-01',
    title: 'Switches y Routers',
    tag: 'Redes',
    iconName: 'router',
    spec: 'L2/L3 · VLAN · BGP/OSPF · Failover',
    desc: 'Segmentación de tráfico, políticas de calidad de servicio (QoS) y alta disponibilidad para oficinas e industria.',
  },
  {
    code: 'SOL-02',
    title: 'Torres de comunicaciones',
    tag: 'Enlaces',
    iconName: 'tower',
    spec: 'PtP / PtMP · Microondas · Largo alcance',
    desc: 'Conectividad dedicada entre sucursales, plantas o localidades remotas sin cobertura de fibra tradicional.',
  },
  {
    code: 'SOL-03',
    title: 'Racks y Cuartos de Datos',
    tag: 'Infraestructura',
    iconName: 'rack',
    spec: 'TIA/EIA-568 · Cat6A · Fibra Óptica',
    desc: 'Diseño, peinado, organización térmica y distribución eléctrica ordenada para cuartos de telecomunicaciones.',
  },
  {
    code: 'SOL-04',
    title: 'Soporte de redes de datos',
    tag: 'Soporte',
    iconName: 'support',
    spec: 'Diagnóstico · Monitoreo · Respuesta ágil',
    desc: 'Detección de cuellos de botella, pérdida de paquetes, interferencias de radiofrecuencia y fallas físicas.',
  },
  {
    code: 'SOL-05',
    title: 'RMO Comunicaciones',
    tag: 'Telecom',
    iconName: 'network',
    spec: 'Ingeniería · Despliegue · Mantenimiento',
    desc: 'Soluciones integrales de radiocomunicación y transporte de datos con respaldo técnico especializado.',
  },
  {
    code: 'SOL-06',
    title: 'Data Science con Python',
    tag: 'Datos',
    iconName: 'data',
    spec: 'Python · Pandas · SQL · Automatización',
    desc: 'Procesamiento de datos operativos, bitácoras y métricas de negocio para decisiones basadas en evidencia.',
  },
]

export const testimonials = [
  {
    quote: 'El servicio fue rápido, con gran conocimiento del tema y ágiles.',
    author: 'Alicia Díaz',
    // TODO: confirm with client - client title/company for Alicia Díaz if desired
    role: 'Cliente verificada · Proyecto de redes y soporte',
  },
  {
    quote: 'La habilidad para resolver problemas y el compromiso con el cliente, lo mejor.',
    author: 'Jesús Pérez',
    // TODO: confirm with client - client title/company for Jesús Pérez if desired
    role: 'Cliente verificado · Infraestructura y comunicaciones',
  },
]

export const clients = [
  {
    name: 'DVT',
    sector: 'Sector Privado / Telecom',
  },
  {
    name: 'Gobierno de Oaxaca',
    sector: 'Sector Público Estatal',
  },
  {
    name: 'PEMEX',
    sector: 'Energía e Industria',
  },
  {
    name: 'VIGS',
    sector: 'Operación Empresarial',
  },
]
