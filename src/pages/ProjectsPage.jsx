import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ProjectCard from '../components/ProjectCard.jsx'
import { getPublishedProjects } from '../lib/projects.js'
import { isSupabaseConfigured } from '../lib/supabase.js'
import { releaseProjectImages } from '../lib/projectImages.js'

const ProjectModal = lazy(() => import('../components/ProjectModal.jsx'))

const filters = [
  { label: 'Todos', value: 'all' },
  { label: 'Branding', value: 'branding' },
  { label: 'Redes sociales', value: 'redes' },
  { label: 'Publicidad', value: 'publicidad' },
  { label: 'Diseño', value: 'diseno' },
]

function formatProjectDate(value) {
  if (!value) return 'Fecha no disponible'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Fecha no disponible'
  return new Intl.DateTimeFormat('es-BO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

function ProjectsPage() {
  const [databaseProjects, setDatabaseProjects] = useState(null)
  const [projectsError, setProjectsError] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [selectedProject, setSelectedProject] = useState(null)
  const projectTriggerRef = useRef(null)

  useEffect(() => () => releaseProjectImages(), [])

  useEffect(() => {
    if (!selectedProject) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedProject(null)
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
      const trigger = projectTriggerRef.current
      if (trigger?.isConnected) trigger.focus()
    }
  }, [selectedProject])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setDatabaseProjects([])
      setProjectsError('No se pudo cargar el catálogo. Comprueba la configuración de Supabase.')
      return undefined
    }

    let active = true
    const loadProjects = async () => {
      setProjectsError('')
      const { data, error } = await getPublishedProjects()
      if (error) {
        if (active) {
          setDatabaseProjects([])
          setProjectsError('No se pudieron cargar los proyectos. Intenta nuevamente más tarde.')
        }
        return
      }

      if (active) {
        setDatabaseProjects(data.map((project) => ({
          ...project,
          alt: `Imagen de ${project.titulo}`,
          title: project.titulo,
          category: project.categoria,
          label: filters.find((filter) => filter.value === project.categoria)?.label ?? project.categoria,
          description: project.descripcion,
          goal: project.descripcion,
          concept: project.descripcion,
          contribution: `Publicado el ${formatProjectDate(project.creado_en ?? project.fecha)}`,
        })))
      }
    }

    loadProjects().catch(() => {
      if (active) {
        setDatabaseProjects([])
        setProjectsError('No se pudieron cargar los proyectos. Intenta nuevamente más tarde.')
      }
    })
    return () => { active = false }
  }, [])

  const openProject = useCallback((project, event) => {
    projectTriggerRef.current = event.currentTarget
    setSelectedProject(project)
  }, [])
  const reportImageError = useCallback(() => {
    setProjectsError('Algunas imágenes no pudieron cargarse. Revisa que las rutas del bucket sean correctas y que los objetos publicados tengan permiso de lectura.')
  }, [])

  const sourceProjects = databaseProjects ?? []
  const visibleProjects = useMemo(() => activeFilter === 'all'
    ? sourceProjects
    : sourceProjects.filter((project) => project.category === activeFilter), [activeFilter, sourceProjects])

  return (
    <>
      <section id="proyectos" className="section alt">
        <div className="container">
          <h3>Proyectos</h3>
          <p className="lead">Una selección de ejercicios conceptuales y propuestas visuales para distintas necesidades de comunicación.</p>
          <div className="filters-wrap">
            <div className="filters" aria-label="Filtrar proyectos">
              {filters.map((filter) => (
                <button
                  className={`filter${activeFilter === filter.value ? ' active' : ''}`}
                  type="button"
                  key={filter.value}
                  aria-pressed={activeFilter === filter.value}
                  onClick={() => setActiveFilter(filter.value)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
          <div className="projects-grid" aria-live="polite">
            {projectsError && <p className="lead" role="alert">{projectsError}</p>}
            {isSupabaseConfigured && databaseProjects === null && <p className="lead" role="status">Cargando proyectos…</p>}
            {visibleProjects.map((project) => (
              <ProjectCard key={project.id} project={project} onOpen={openProject} onImageError={reportImageError} />
            ))}
            {isSupabaseConfigured && databaseProjects !== null && visibleProjects.length === 0 && <p className="lead">No hay proyectos publicados en esta categoría todavía.</p>}
          </div>
        </div>
      </section>
      {selectedProject && (
        <Suspense fallback={<p className="lead" role="status">Cargando detalle…</p>}>
          <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} onImageError={reportImageError} />
        </Suspense>
      )}
    </>
  )
}

export default ProjectsPage
