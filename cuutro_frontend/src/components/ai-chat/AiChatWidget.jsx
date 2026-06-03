import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import aiLogo from '../../assets/images/usefull/ai-logo.jpg'
import { AI_FAQ_PATH } from '../../features/ai-chat/constants/aiChatPaths'
import AiChatPanel from './AiChatPanel'

import '../../assets/styles/ai-chat/AiChatWidget.css'

export default function AiChatWidget() {
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  if (location.pathname === AI_FAQ_PATH) {
    return null
  }

  const handleExpand = () => {
    setOpen(false)
    navigate(AI_FAQ_PATH)
  }

  return (
    <div className="ai-chat-root" aria-live="polite">
      {open ? (
        <AiChatPanel
          variant="widget"
          onClose={() => setOpen(false)}
          onExpand={handleExpand}
          autoFocus
        />
      ) : null}

      <button
        type="button"
        className="ai-chat-fab"
        onClick={() => {
          setOpen((value) => !value)
        }}
        aria-expanded={open}
        aria-label={open ? 'Thu gọn trợ lý AI' : 'Mở trợ lý AI'}
      >
        <img src={aiLogo} alt="Trợ lý AI" />
      </button>
    </div>
  )
}
