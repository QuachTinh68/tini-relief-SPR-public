import PropTypes from 'prop-types'

import aiLogo from '../../assets/images/usefull/ai-logo.jpg'
import { formatAiChatContent } from '../../features/ai-chat/utils/formatAiChatContent'

function ErrorBubble({ message, onRetry }) {
  return (
    <div className="ai-chat-error-card">
      <div className="ai-chat-error-icon" aria-hidden="true">
        <i className="fa-regular fa-face-frown" />
      </div>
      <div className="ai-chat-error-body">
        <strong>Rất tiếc!</strong>
        <p>{message}</p>
        {onRetry ? (
          <button type="button" className="ai-chat-error-retry" onClick={onRetry}>
            <i className="fa-solid fa-rotate-right" aria-hidden="true" />
            Thử lại
          </button>
        ) : null}
      </div>
    </div>
  )
}

ErrorBubble.propTypes = {
  message: PropTypes.string.isRequired,
  onRetry: PropTypes.func,
}

ErrorBubble.defaultProps = {
  onRetry: null,
}

export default function AiChatMessage({ message, onRetryError }) {
  const isUser = message.role === 'user'
  const isError = message.role === 'error'

  if (isError) {
    return (
      <div className="ai-chat-msg ai-chat-msg--assistant ai-chat-msg--error">
        <div className="ai-chat-msg-bubble ai-chat-msg-bubble--error">
          <div className="ai-chat-msg-bubble-head">
            <img src={aiLogo} alt="" className="ai-chat-msg-avatar" aria-hidden="true" />
            <span className="ai-chat-msg-sender">Trợ lý AI</span>
          </div>
          <ErrorBubble message={message.content} onRetry={onRetryError} />
        </div>
      </div>
    )
  }

  if (isUser) {
    return (
      <div className="ai-chat-msg ai-chat-msg--user">
        <div className="ai-chat-msg-bubble">
          <div className="ai-chat-msg-text">{message.content}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="ai-chat-msg ai-chat-msg--assistant">
      <div className="ai-chat-msg-bubble">
        <div className="ai-chat-msg-bubble-head">
          <img src={aiLogo} alt="" className="ai-chat-msg-avatar" aria-hidden="true" />
          <span className="ai-chat-msg-sender">Trợ lý AI</span>
        </div>
        <div className="ai-chat-msg-text ai-chat-msg-text--formatted">
          {formatAiChatContent(message.content)}
        </div>
      </div>
    </div>
  )
}

AiChatMessage.propTypes = {
  message: PropTypes.shape({
    id: PropTypes.string.isRequired,
    role: PropTypes.oneOf(['user', 'assistant', 'error']).isRequired,
    content: PropTypes.string.isRequired,
  }).isRequired,
  onRetryError: PropTypes.func,
}

AiChatMessage.defaultProps = {
  onRetryError: null,
}
