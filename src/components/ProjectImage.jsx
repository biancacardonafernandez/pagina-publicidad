import { useEffect, useRef, useState } from 'react'
import { getProjectImageSource, loadProjectImage } from '../lib/projectImages.js'

function getResponsiveSource(sourceUrl, reserveSquare, wideCard) {
  if (!sourceUrl) return {}
  try {
    const url = new URL(sourceUrl)
    const parts = url.pathname.split('/').filter(Boolean)
    if (url.origin !== 'https://i.pinimg.com' || !['736x', '1200x'].includes(parts[0])) return {}

    const widths = parts[0] === '1200x' ? [474, 736, 1200] : [474, 736]
    const srcSet = widths.map((width) => {
      const variantUrl = new URL(url.href)
      variantUrl.pathname = `/${width}x/${parts.slice(1).join('/')}`
      return `${variantUrl.href} ${width}w`
    }).join(', ')
    const sizes = reserveSquare
      ? `(max-width: 600px) calc(100vw - 4rem), (max-width: 900px) calc(50vw - 2.5rem), (max-width: 1100px) ${wideCard ? 'calc(50vw - 2.75rem)' : 'calc(33.333vw - 2.33rem)'}, ${wideCard ? '506px' : '330px'}`
      : '(max-width: 600px) calc(90vw - 2rem), (max-width: 900px) calc(85vw - 3rem), 315px'
    return { srcSet, sizes }
  } catch {
    return {}
  }
}

function ProjectImage({ project, className, eager = false, reserveSquare = false, onImageError }) {
  const imageRef = useRef(null)
  const source = getProjectImageSource(project)
  const wideCard = project.layout === 'project-large' || project.layout === 'project-wide'
  const responsiveSource = getResponsiveSource(source.url, reserveSquare, wideCard)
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
      srcSet={image.src ? responsiveSource.srcSet : undefined}
      sizes={image.src ? responsiveSource.sizes : undefined}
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
