import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Cuộn lên đầu trang khi đổi route (tránh giữ scroll từ landing / trang dài).
 * Nếu URL có hash (#campaigns, #help…) thì cuộn tới anchor trên trang hiện tại.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const id = hash.replace(/^#/, '')
      requestAnimationFrame(() => {
        const target = document.getElementById(id)
        if (target) {
          target.scrollIntoView({ block: 'start', behavior: 'smooth' })
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
        }
      })
      return
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname, hash])

  return null
}
