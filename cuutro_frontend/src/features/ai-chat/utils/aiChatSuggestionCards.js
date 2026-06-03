import { getSuggestionsForPath } from '../../../components/ai-chat/aiChatSuggestions'

function resolveSuggestionIcon(question = '') {
  const text = String(question).toLowerCase()

  if (text.includes('báo cáo') || text.includes('publish')) {
    return { icon: 'fa-solid fa-file-lines', tone: 'doc' }
  }
  if (text.includes('giao dịch') || text.includes('đối soát') || text.includes('khớp') || text.includes('saoke')) {
    return { icon: 'fa-solid fa-triangle-exclamation', tone: 'warn' }
  }
  if (text.includes('chiến dịch') || text.includes('đóng góp') || text.includes('quyên')) {
    return { icon: 'fa-solid fa-hand-holding-heart', tone: 'campaign' }
  }
  if (text.includes('yêu cầu') || text.includes('xác minh') || text.includes('volunteer')) {
    return { icon: 'fa-solid fa-clipboard-check', tone: 'request' }
  }
  if (text.includes('dashboard') || text.includes('chỉ số') || text.includes('admin')) {
    return { icon: 'fa-solid fa-chart-line', tone: 'admin' }
  }
  if (text.includes('an toàn') || text.includes('lưu ý')) {
    return { icon: 'fa-solid fa-shield-heart', tone: 'safety' }
  }

  return { icon: 'fa-regular fa-circle-question', tone: 'default' }
}

export function getSuggestionCards(pathname = '', authSession = null, limit = 6) {
  const questions = getSuggestionsForPath(pathname, authSession).slice(0, limit)

  return questions.map((question, index) => {
    const meta = resolveSuggestionIcon(question)
    return {
      id: `suggestion-${index}-${question.slice(0, 12)}`,
      question,
      icon: meta.icon,
      tone: meta.tone,
    }
  })
}
