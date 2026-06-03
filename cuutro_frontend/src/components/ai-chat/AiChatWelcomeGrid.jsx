import PropTypes from 'prop-types'

export default function AiChatWelcomeGrid({ cards, disabled, onSelect }) {
  if (!cards.length) return null

  return (
    <div className="ai-chat-welcome-grid" role="group" aria-label="Gợi ý câu hỏi">
      {cards.map((card) => (
        <button
          key={card.id}
          type="button"
          className={`ai-chat-welcome-card ai-chat-welcome-card--${card.tone}`}
          disabled={disabled}
          onClick={() => onSelect(card.question)}
        >
          <span className="ai-chat-welcome-card__icon" aria-hidden="true">
            <i className={card.icon} />
          </span>
          <span className="ai-chat-welcome-card__text">{card.question}</span>
        </button>
      ))}
    </div>
  )
}

AiChatWelcomeGrid.propTypes = {
  cards: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    question: PropTypes.string.isRequired,
    icon: PropTypes.string.isRequired,
    tone: PropTypes.string.isRequired,
  })).isRequired,
  disabled: PropTypes.bool,
  onSelect: PropTypes.func.isRequired,
}

AiChatWelcomeGrid.defaultProps = {
  disabled: false,
}
