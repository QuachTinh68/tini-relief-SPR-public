/**
 * Chuyển câu trả lời AI (Markdown đơn giản) thành JSX để không hiển thị thô dấu *.
 */

function parseInline(text) {
  const nodes = []
  const pattern = /\*\*(.+?)\*\*/g
  let lastIndex = 0
  let match = pattern.exec(text)

  while (match) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }
    nodes.push(<strong key={`b-${match.index}`}>{match[1]}</strong>)
    lastIndex = match.index + match[0].length
    match = pattern.exec(text)
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }

  return nodes.length ? nodes : [text]
}

function flushList(blocks, listType, listItems) {
  if (!listItems.length) return { listType: null, listItems: [] }
  const Tag = listType === 'ol' ? 'ol' : 'ul'
  blocks.push(
    <Tag key={`list-${blocks.length}`} className="ai-chat-md-list">
      {listItems.map((item, index) => (
        <li key={`${listType}-${index}`}>{parseInline(item)}</li>
      ))}
    </Tag>,
  )
  return { listType: null, listItems: [] }
}

export function formatAiChatContent(content) {
  const text = String(content || '')
  if (!text.trim()) return null

  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const blocks = []
  let listType = null
  let listItems = []

  const pushListFlush = () => {
    const next = flushList(blocks, listType, listItems)
    listType = next.listType
    listItems = next.listItems
  }

  lines.forEach((line, lineIndex) => {
    const trimmed = line.trim()
    const ordered = /^(\d+)\.\s+(.+)$/.exec(trimmed)
    const bullet = /^[-*•]\s+(.+)$/.exec(trimmed)

    if (ordered) {
      if (listType !== 'ol') {
        pushListFlush()
        listType = 'ol'
      }
      listItems.push(ordered[2])
      return
    }

    if (bullet) {
      if (listType !== 'ul') {
        pushListFlush()
        listType = 'ul'
      }
      listItems.push(bullet[1])
      return
    }

    pushListFlush()

    if (!trimmed) {
      if (blocks.length && lineIndex < lines.length - 1) {
        blocks.push(<div key={`gap-${lineIndex}`} className="ai-chat-md-gap" aria-hidden="true" />)
      }
      return
    }

    blocks.push(
      <p key={`p-${lineIndex}`} className="ai-chat-md-p">
        {parseInline(trimmed)}
      </p>,
    )
  })

  pushListFlush()
  return blocks
}
