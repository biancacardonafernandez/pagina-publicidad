import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router'
import ServiceCard from './components/ServiceCard.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import useReveal from './hooks/useReveal.js'
import './App.css'

const AdviceForm = lazy(() => import('./components/AdviceForm.jsx'))
const AdminPage = lazy(() => import('./components/AdminPage.jsx'))
const ProjectsPage = lazy(() => import('./pages/ProjectsPage.jsx'))

const services = [
  {
    title: 'Gestión de redes sociales',
    description: 'Presencia digital estratégica, contenido y community management.',
    detail: 'Organizamos tu presencia digital con calendario, contenido y seguimiento de la conversación.',
    id: 'detalle-redes',
    icon: <><rect x="2" y="2" width="20" height="20" rx="2" /><path d="M16 11.37A4 4 0 1 1 12.63 8" /></>,
  },
  {
    title: 'Branding e identidad visual',
    description: 'Identidad reconocible, coherente y memorable para tu marca.',
    detail: 'Definimos una identidad reconocible: concepto, sistema visual y aplicaciones para tu marca.',
    id: 'detalle-branding',
    icon: <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></>,
  },
  {
    title: 'Creación de contenido',
    description: 'Piezas claras, atractivas y adaptadas a cada plataforma.',
    detail: 'Convertimos tus ideas en piezas claras, atractivas y adaptadas a cada canal.',
    id: 'detalle-contenido',
    icon: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></>,
  },
  {
    title: 'Publicidad digital',
    description: 'Campañas enfocadas en resultados, audiencias y conversión.',
    detail: 'Diseñamos campañas con objetivos claros, audiencias relevantes y optimización continua.',
    id: 'detalle-publicidad',
    icon: <><path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" /></>,
  },
  {
    title: 'Estrategia de marketing',
    description: 'Diagnóstico, objetivos y acciones alineadas para crecer.',
    detail: 'Conectamos diagnóstico, objetivos y acciones para que tu comunicación tenga dirección.',
    id: 'detalle-estrategia',
    icon: <><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></>,
  },
  {
    title: 'Diseño gráfico',
    description: 'Piezas visuales coherentes y consistentes para tu identidad.',
    detail: 'Desarrollamos piezas para campañas, redes y soportes impresos con una misma línea visual.',
    id: 'detalle-diseno',
    icon: <><path d="M6 9l6-6 6 6M3 8h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8z" /></>,
  },
  {
    title: 'Producción audiovisual',
    description: 'Videos e imágenes que comunican el valor de tu marca.',
    detail: 'Planificamos y producimos videos e imágenes que hacen visible el valor de tu marca.',
    id: 'detalle-audiovisual',
    icon: <><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" /></>,
  },
]

const processSteps = [
  ['01', 'Descubrimiento', 'Investigación, análisis y briefing detallado.'],
  ['02', 'Estrategia', 'Definición de objetivos, audiencia y KPIs.'],
  ['03', 'Concepto', 'Ideación creativa y propuestas visuales.'],
  ['04', 'Producción', 'Desarrollo de piezas, diseños y contenidos.'],
  ['05', 'Revisión', 'Feedback, ajustes y optimizaciones.'],
  ['06', 'Entrega', 'Entregables finales y reporte de resultados.'],
]

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppLayout />
    </BrowserRouter>
  )
}

function AppLayout() {
  const location = useLocation()

  useEffect(() => {
    if (location.hash) {
      window.requestAnimationFrame(() => {
        const target = document.getElementById(decodeURIComponent(location.hash.slice(1)))
        if (!target) return
        const headerHeight = document.querySelector('.nav-wrap')?.getBoundingClientRect().height ?? 0
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.scrollY - headerHeight - 16,
          behavior: 'smooth',
        })
      })
    } else {
      window.scrollTo(0, 0)
    }
  }, [location.pathname, location.hash])

  return (
    <>
      <SiteHeader />
      <main>
        <Suspense fallback={<div className="container section" role="status">Cargando sección…</div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/servicios" element={<ServicesPage />} />
            <Route path="/proyectos" element={<ProjectsPage />} />
            <Route path="/proceso" element={<ProcessPage />} />
            <Route path="/nosotros" element={<AboutPage />} />
            <Route path="/contacto" element={<ContactPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <SiteFooter />
    </>
  )
}

function HomePage() {
  const [heroRef, heroReveal] = useReveal()

  return (
    <section id="inicio" className="hero">
      <div className="container hero-grid">
        <div ref={heroRef} className={`hero-content ${heroReveal}`}>
          <h1 className="brand">GAM+</h1>
          <h2 className="eyebrow">Convertimos ideas en marcas que conectan.</h2>
          <p>Combinamos estrategia, diseño y comunicación para ayudar a emprendimientos y empresas a construir marcas relevantes y crecer con intención.</p>
          <div className="hero-actions">
            <Link className="btn outline" to="/servicios">Conoce nuestros servicios</Link>
            <Link className="btn primary" to="/contacto#asesoramiento">Quiero asesoramiento</Link>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <img
            src="https://i.pinimg.com/1200x/00/9f/b2/009fb2f8fb2d0c1de658461d3dbc93b8.jpg"
            srcSet="https://i.pinimg.com/474x/00/9f/b2/009fb2f8fb2d0c1de658461d3dbc93b8.jpg 474w, https://i.pinimg.com/736x/00/9f/b2/009fb2f8fb2d0c1de658461d3dbc93b8.jpg 736w, https://i.pinimg.com/1200x/00/9f/b2/009fb2f8fb2d0c1de658461d3dbc93b8.jpg 1200w"
            sizes="(max-width: 900px) calc(100vw - 4rem), 420px"
            alt=""
            width="1026"
            height="1602"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </div>
    </section>
  )
}

function ServicesPage() {
  return (
    <section id="servicios" className="section">
      <div className="container">
        <h3>Servicios</h3>
        <p className="lead">Soluciones creativas e integradas para tu marca.</p>
        <div className="cards services-grid">
          {services.map((service) => <ServiceCard key={service.id} service={service} />)}
        </div>
        <div className="service-details" aria-label="Detalle de servicios">
          {services.map((service) => (
            <article id={service.id} key={service.id}>
              <h4>{service.title}</h4>
              <p>{service.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function ProcessPage() {
  const [progressReady, setProgressReady] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setProgressReady(true), 300)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <section id="proceso" className="section">
          <div className="container">
            <h3>Nuestro proceso</h3>
            <p className="lead">Cómo trabajamos paso a paso en cada proyecto.</p>
            <div className="process-grid process-timeline">
              {processSteps.map(([number, title, description]) => (
                <ProcessStep key={number} number={number} title={title} description={description} />
              ))}
            </div>
            <div className="project-tracker">
              <h4>Ejemplo de seguimiento: identidad de marca</h4>
              <div className="tracker">
                <div className="progress" role="progressbar" aria-label="Progreso de producción" aria-valuemin="0" aria-valuemax="100" aria-valuenow="70">
                  <div className={`progress-fill${progressReady ? ' ready' : ''}`} />
                </div>
                <p>Progreso: <strong>70%</strong> — Etapa actual: <em>Producción</em></p>
              </div>
            </div>
          </div>
    </section>
  )
}

function ContactPage() {
  const [clientCtaRef, clientCtaReveal] = useReveal()
  const [contactRef, contactReveal] = useReveal()

  return (
    <>
      <section id="clientes" className="section alt">
        <div ref={clientCtaRef} className={`container cta-box ${clientCtaReveal}`}>
          <h3>¿Ya trabajas con GAM+?</h3>
          <p>En futuros proyectos podrás consultar avances y entregables desde un espacio privado.</p>
          <Link className="btn outline" to="/contacto#asesoramiento">Solicitar información</Link>
        </div>
      </section>
      <section id="asesoramiento" className="section">
          <div className="container">
            <h3>¿No sabes por dónde empezar?</h3>
            <p className="lead">Cuéntanos sobre tu proyecto y te ayudaremos a encontrar una estrategia.</p>
            <Suspense fallback={<p className="lead" role="status">Cargando formulario…</p>}>
              <AdviceForm />
            </Suspense>
          </div>
      </section>
      <section id="contacto" className="section">
        <div ref={contactRef} className={`container contact-grid ${contactReveal}`}>
            <div>
              <h3>Construyamos algo que haga crecer tu marca.</h3>
              <p>Escríbenos para conversar sobre tu próximo proyecto.</p>
            </div>
            <div className="socials">
              <a className="btn outline" href="https://www.instagram.com/gammas_studios?utm_source=ig_web_button_share_sheet&amp;igsh=ZDNlZDc0MzIxNw==" target="_blank" rel="noopener noreferrer">Instagram</a>
              <a className="btn outline" href="https://www.tiktok.com/@gammas_studios" target="_blank" rel="noopener noreferrer">Tik Tok</a>
            </div>
        </div>
      </section>
    </>
  )
}

function AboutPage() {
  return (
    <section id="nosotros" className="section alt">
      <div className="container">
        <h3>Nosotros</h3>
        <p>GAM+ es una agencia de publicidad creativa que acompaña a emprendimientos y empresas a convertir sus ideas en comunicación clara, atractiva y estratégica.</p>
        <ul className="values">
          <li>Creatividad</li>
          <li>Estrategia</li>
          <li>Organización</li>
          <li>Comunicación</li>
          <li>Resultados</li>
        </ul>
      </div>
    </section>
  )
}

function NotFoundPage() {
  return (
    <section className="section">
      <div className="container">
        <h3>Página no encontrada</h3>
        <p className="lead">La dirección que buscas no existe o pudo haber cambiado.</p>
        <Link className="btn primary" to="/">Volver al inicio</Link>
      </div>
    </section>
  )
}

function ProcessStep({ number, title, description }) {
  const [stepRef, revealClass] = useReveal()

  return (
    <div ref={stepRef} className={`step ${revealClass}`}>
      <span className="step-number">{number}</span>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  )
}

export default App
