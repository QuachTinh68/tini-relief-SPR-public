import { authFetch } from '../../auth/api/authHttp'
import { resolveAiChatErrorMessage } from '../utils/resolveAiChatErrorMessage'

/**
 * @param {{ question: string, topK?: number, module?: string | null }} payload
 */
export async function sendAiChatMessage(payload) {
  const question = String(payload?.question || '').trim()
  if (!question) {
    throw new Error('Vui lòng nhập câu hỏi.')
  }

  let response
  try {
    response = await authFetch(
      '/api/ai/chat',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          topK: payload?.topK ?? 5,
          module: payload?.module ?? null,
        }),
      },
      { retryOn401: false },
    )
  } catch {
    throw new Error(resolveAiChatErrorMessage(new Error('Failed to fetch')))
  }

  if (!response.ok) {
    let serverMessage = ''
    try {
      const body = await response.json()
      if (typeof body?.message === 'string') {
        serverMessage = body.message
      }
    } catch {
      // ignore
    }
    throw new Error(resolveAiChatErrorMessage(new Error(serverMessage), response.status))
  }

  const text = await response.text()
  if (!text?.trim()) {
    return null
  }
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(resolveAiChatErrorMessage(new Error(text)))
  }
}
