import PropTypes from 'prop-types'

import aiLogo from '../../assets/images/usefull/ai-logo.jpg'
import useAiChat, { AI_CHAT_MAX_QUESTION_LENGTH } from '../../features/ai-chat/hooks/useAiChat'
import AiChatMessage from './AiChatMessage'
import AiChatWelcomeGrid from './AiChatWelcomeGrid'

function AiChatPanelView({
  chat,
  variant,
  onClose,
  onExpand,
  autoFocus,
}) {
  const {
    chatRole,
    suggestionCards,
    input,
    setInput,
    loading,
    showHintPanel,
    setShowHintPanel,
    attachNotice,
    messages,
    messagesEndRef,
    inputRef,
    fileInputRef,
    handleRetryLast,
    handleSubmit,
    submitQuestion,
    showWelcomeSuggestions,
    clearCurrentChat,
    handleAttachmentClick,
    handleAttachmentChange,
  } = chat

  const isPage = variant === 'page'
  const showCenterWelcome = showWelcomeSuggestions && isPage
  const showFooterChips = (showHintPanel || (showWelcomeSuggestions && !isPage)) && !loading

  const roleBadgeClass = chatRole === 'ADMIN'
    ? 'ai-chat-role-badge--admin'
    : chatRole === 'VOLUNTEER'
      ? 'ai-chat-role-badge--volunteer'
      : chatRole === 'USER'
        ? 'ai-chat-role-badge--user'
        : 'ai-chat-role-badge--guest'

  return (
    <div
      className={`ai-chat-panel${isPage ? ' ai-chat-panel--page' : ''}`}
      role="dialog"
      aria-label="Trợ lý AI"
    >
      <header className="ai-chat-header">
        <img src={aiLogo} alt="" className="ai-chat-header-avatar" />
        <div className="ai-chat-header-text">
          <strong>{isPage ? 'Hỏi đáp cùng AI' : 'Trợ lý AI TiNi Relief'}</strong>
          {chatRole === 'GUEST' ? (
            <small>Tài liệu công khai — đăng nhập để xem thêm</small>
          ) : (
            <span className={`ai-chat-role-badge ${roleBadgeClass}`}>
              Phạm vi: {chatRole}
            </span>
          )}
        </div>
        <div className="ai-chat-header-actions">
          {isPage ? (
            <button
              type="button"
              className="ai-chat-header-btn"
              onClick={clearCurrentChat}
              aria-label="Xóa cuộc trò chuyện hiện tại"
              title="Xóa cuộc trò chuyện hiện tại"
            >
              <i className="fa-solid fa-trash-can" aria-hidden="true" />
            </button>
          ) : null}
          {!isPage && onExpand ? (
            <button
              type="button"
              className="ai-chat-header-btn"
              onClick={onExpand}
              aria-label="Mở rộng màn hình chat"
              title="Mở rộng màn hình chat"
            >
              <i className="fa-solid fa-up-right-and-down-left-from-center" aria-hidden="true" />
            </button>
          ) : null}
          {!isPage && onClose ? (
            <button
              type="button"
              className="ai-chat-header-btn"
              onClick={onClose}
              aria-label="Đóng hộp thoại"
            >
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </header>

      <div className={`ai-chat-messages${showCenterWelcome ? ' ai-chat-messages--welcome' : ''}`}>
        {messages.map((message) => (
          <AiChatMessage
            key={message.id}
            message={message}
            onRetryError={message.role === 'error' ? handleRetryLast : null}
          />
        ))}

        {showCenterWelcome ? (
          <AiChatWelcomeGrid
            cards={suggestionCards}
            disabled={loading}
            onSelect={submitQuestion}
          />
        ) : null}

        {loading ? (
          <div className="ai-chat-msg ai-chat-msg--assistant">
            <div className="ai-chat-msg-bubble">
              <div className="ai-chat-msg-bubble-head">
                <img src={aiLogo} alt="" className="ai-chat-msg-avatar" aria-hidden="true" />
                <span className="ai-chat-msg-sender">Trợ lý AI</span>
              </div>
              <div className="ai-chat-typing" aria-label="Đang trả lời">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        ) : null}
        <div ref={messagesEndRef} />
      </div>

      <div className="ai-chat-footer">
        {showFooterChips ? (
          <div className="ai-chat-suggestions" role="group" aria-label="Gợi ý câu hỏi">
            {suggestionCards.map((card) => (
              <button
                key={card.id}
                type="button"
                className="ai-chat-suggestion"
                disabled={loading}
                onClick={() => submitQuestion(card.question)}
              >
                {card.question}
              </button>
            ))}
          </div>
        ) : null}

        {attachNotice ? <p className="ai-chat-attach-notice">{attachNotice}</p> : null}

        <form className="ai-chat-composer" onSubmit={handleSubmit}>
          <input
            ref={fileInputRef}
            type="file"
            className="ai-chat-file-input"
            accept=".pdf,.xlsx,.xls,.csv,.png,.jpg,.jpeg,.webp"
            onChange={handleAttachmentChange}
            tabIndex={-1}
            aria-hidden="true"
          />

          <button
            type="button"
            className="ai-chat-tool-btn"
            title="Đính kèm tệp"
            aria-label="Đính kèm tệp"
            disabled={loading}
            onClick={handleAttachmentClick}
          >
            <i className="fa-solid fa-paperclip" aria-hidden="true" />
          </button>

          <button
            type="button"
            className={`ai-chat-tool-btn ${showHintPanel ? 'is-active' : ''}`}
            title="Gợi ý câu hỏi"
            aria-label="Gợi ý câu hỏi"
            disabled={loading}
            onClick={() => setShowHintPanel((value) => !value)}
          >
            <i className="fa-regular fa-lightbulb" aria-hidden="true" />
          </button>

          <div className="ai-chat-input-wrap">
            <textarea
              ref={inputRef}
              className="ai-chat-input"
              rows={1}
              placeholder="Nhập câu hỏi của bạn..."
              value={input}
              maxLength={AI_CHAT_MAX_QUESTION_LENGTH}
              autoFocus={autoFocus}
              onChange={(event) => {
                setInput(event.target.value.slice(0, AI_CHAT_MAX_QUESTION_LENGTH))
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  handleSubmit(event)
                }
              }}
              disabled={loading}
              aria-label="Câu hỏi"
            />
            <button
              type="submit"
              className="ai-chat-send"
              disabled={loading || !input.trim()}
              aria-label="Gửi câu hỏi"
            >
              <i className="fa-solid fa-paper-plane" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

AiChatPanelView.propTypes = {
  chat: PropTypes.object.isRequired,
  variant: PropTypes.oneOf(['widget', 'page']),
  onClose: PropTypes.func,
  onExpand: PropTypes.func,
  autoFocus: PropTypes.bool,
}

AiChatPanelView.defaultProps = {
  variant: 'widget',
  onClose: null,
  onExpand: null,
  autoFocus: false,
}

function AiChatPanelWithHook(props) {
  const chat = useAiChat()
  return <AiChatPanelView chat={chat} {...props} />
}

export default function AiChatPanel({ chatState, ...props }) {
  if (chatState) {
    return <AiChatPanelView chat={chatState} {...props} />
  }
  return <AiChatPanelWithHook {...props} />
}

AiChatPanel.propTypes = {
  chatState: PropTypes.object,
  variant: PropTypes.oneOf(['widget', 'page']),
  onClose: PropTypes.func,
  onExpand: PropTypes.func,
  autoFocus: PropTypes.bool,
}

AiChatPanel.defaultProps = {
  chatState: null,
  variant: 'widget',
  onClose: null,
  onExpand: null,
  autoFocus: false,
}
