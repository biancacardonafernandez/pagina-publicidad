import { useEffect, useRef, useState } from 'react'
import { getProjectImageSource, loadProjectImage } from '../lib/projectImages.js'

function ProjectImage({ project, className, eager = false, reserveSquare = false, onImageError }) {
  const imageRef = useRef(null)
  const source = getProjectImageSource(project)
  const [image, setImage] = useState(() => source.url
    ? { src: source.url, failed: false }
    : { src: '', failed: Boolean(source.error) })

  useEffect(() => {
    let active = true
    if (source.url) return undefined
    if (source.error || !source.path) {
      onImageError?.()
      return undefined
    }

    const startLoading = () => {
      loadProjectImage(source.path).then((result) => {
        if (active) {
          setImage(result)
          if (result.failed) onImageError?.()
        }
      })
    }

    if (eager || !('IntersectionObserver' in window)) {
      startLoading()
      return () => { active = false }
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect()
        startLoading()
      }
    }, { rootMargin: '300px' })
    if (imageRef.current) observer.observe(imageRef.current)
    return () => {
      active = false
      observer.disconnect()
    }
  }, [eager, onImageError, source.error, source.path, source.url])

  const handleImageError = () => {
    setImage({ src: '', failed: true })
    onImageError?.()
  }

  return (
    <img
      ref={imageRef}
      className={className}
      src={image.src || undefined}
      alt={project.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      width={reserveSquare ? 640 : undefined}
      height={reserveSquare ? 640 : undefined}
      aria-label={image.failed ? `${project.alt} no disponible` : undefined}
      onError={handleImageError}
    />
  )
}

export default ProjectImage
