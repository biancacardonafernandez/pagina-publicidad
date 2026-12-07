import { supabase } from './supabase.js'

const imageCache = new Map()

function getProjectImageReference(project) {
  const relatedFile = project.project_files?.[0]?.clave_almacenamiento
  let reference = typeof relatedFile === 'string' && relatedFile.trim()
    ? relatedFile.trim()
    : typeof project.imagen === 'string' ? project.imagen.trim() : ''
  if (!reference) return { error: true }

  if (!/^https?:\/\//i.test(reference)) return { path: reference }

  try {
    const url = new URL(reference)
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
    const configuredOrigin = supabaseUrl ? new URL(supabaseUrl).origin : ''
    const objectRoute = '/storage/v1/object/'
    if (url.origin === configuredOrigin && url.pathname.includes(objectRoute)) {
      const objectParts = url.pathname.slice(url.pathname.indexOf(objectRoute) + objectRoute.length).split('/')
      const routeType = objectParts.shift()
      const bucket = objectParts.shift()
      if (['public', 'authenticated', 'sign'].includes(routeType) && bucket === 'project-private-images') {
        return { path: objectParts.map((part) => decodeURIComponent(part)).join('/') }
      }
    }

    if (url.protocol !== 'https:' || project.estado !== 'publicado') return { error: project.estado === 'publicado' }
    return { url: url.href }
  } catch {
    return { error: true }
  }
}

function downloadProjectImage(path) {
  const cached = imageCache.get(path)
  if (cached) return cached

  const request = supabase.storage.from('project-private-images').download(path)
    .then(({ data, error }) => {
      if (error || !data) return { src: '', failed: true }
      const src = URL.createObjectURL(data)
      if (imageCache.get(path) !== request) URL.revokeObjectURL(src)
      return { src, failed: false }
    })
    .catch(() => ({ src: '', failed: true }))
  imageCache.set(path, request)
  return request
}

export function getProjectImageSource(project) {
  return getProjectImageReference(project)
}

export function loadProjectImage(path) {
  return downloadProjectImage(path)
}

export function releaseProjectImages() {
  const pending = [...imageCache.values()]
  imageCache.clear()
  pending.forEach((request) => request.then(({ src }) => {
    if (src) URL.revokeObjectURL(src)
  }))
}
