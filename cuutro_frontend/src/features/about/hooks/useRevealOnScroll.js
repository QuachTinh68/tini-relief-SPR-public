import { useEffect } from 'react'

export default function useRevealOnScroll(selector = '.reveal') {
  useEffect(() => {
    const nodes = document.querySelectorAll(selector)
    if (!nodes.length) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('visible')
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.14 },
    )

    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [selector])
}
