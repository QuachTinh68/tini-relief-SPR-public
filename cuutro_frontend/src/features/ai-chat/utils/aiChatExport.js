export function exportChatTranscript(messages, filenamePrefix = 'tini-ai-chat') {
  const lines = messages.map((message) => {
    const label = message.role === 'user'
      ? 'Bạn'
      : message.role === 'assistant'
        ? 'Trợ lý AI'
        : 'Lỗi'
    return `[${label}]\n${message.content}`
  })

  const content = lines.join('\n\n---\n\n')
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `${filenamePrefix}-${Date.now()}.txt`
  anchor.click()
  URL.revokeObjectURL(url)
}
