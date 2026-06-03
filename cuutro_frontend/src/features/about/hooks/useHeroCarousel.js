import { useCallback, useEffect, useState } from 'react'

export default function useHeroCarousel(slideCount, intervalMs = 6000) {
  const [index, setIndex] = useState(0)

  const go = useCallback((nextIndex) => {
    if (!slideCount) return
    setIndex((nextIndex + slideCount) % slideCount)
  }, [slideCount])

  useEffect(() => {
    if (!slideCount) return undefined
    const timer = setInterval(() => go(index + 1), intervalMs)
    return () => clearInterval(timer)
  }, [go, index, intervalMs, slideCount])

  return {
    index,
    goPrev: () => go(index - 1),
    goNext: () => go(index + 1),
    goTo: (i) => go(i),
  }
}
