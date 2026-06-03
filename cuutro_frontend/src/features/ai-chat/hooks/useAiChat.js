import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

import { sendAiChatMessage } from '../api/aiChatApi'
import { getAuthSession, onAuthSessionChange } from '../../auth/api/authStorage'
import { resolveAiChatRole, welcomeMessageForRole } from '../utils/resolveAiChatRole'
import { getSuggestionCards } from '../utils/aiChatSuggestionCards'
import { exportChatTranscript } from '../utils/aiChatExport'

const WELCOME_ID = 'welcome'
export const AI_CHAT_MAX_QUESTION_LENGTH = 500
const INPUT_MAX_LINES = 4
const AI_CHAT_HISTORY_STORAGE_PREFIX = 'tini_relief_ai_chat_history'

const sharedChatMemory = {
  messages: null,
  input: '',
  showHintPanel: false,
  attachNotice: '',
}

function createWelcomeMessage(role) {
  return {
    id: WELCOME_ID,
    role: 'assistant',
    content: welcomeMessageForRole(role),
  }
}

function buildHistoryStorageKey(authSession, chatRole) {
  const userId = authSession?.user?.id || authSession?.user?.email || 'guest'
  return `${AI_CHAT_HISTORY_STORAGE_PREFIX}:${chatRole}:${userId}`
}

function loadStoredMessages(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) return null
    return parsed
  } catch {
    return null
  }
}

export default function useAiChat() {
  const location = useLocation()
  const [authSession, setAuthSession] = useState(() => getAuthSession())
  const chatRole = useMemo(() => resolveAiChatRole(authSession), [authSession])
  const storageKey = useMemo(
    () => buildHistoryStorageKey(authSession, chatRole),
    [authSession, chatRole],
  )

  const suggestionCards = useMemo(
    () => getSuggestionCards(location.pathname, authSession),
    [location.pathname, authSession],
  )

  const [input, setInput] = useState(() => sharedChatMemory.input || '')
  const [loading, setLoading] = useState(false)
  const [showHintPanel, setShowHintPanel] = useState(() => sharedChatMemory.showHintPanel || false)
  const [attachNotice, setAttachNotice] = useState(() => sharedChatMemory.attachNotice || '')
  const [messages, setMessages] = useState(() => (
    Array.isArray(sharedChatMemory.messages) && sharedChatMemory.messages.length > 0
      ? sharedChatMemory.messages
      : [createWelcomeMessage(resolveAiChatRole(getAuthSession()))]
  ))
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const fileInputRef = useRef(null)
  const lastFailedQuestionRef = useRef('')

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const resizeInput = useCallback(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    const styles = window.getComputedStyle(el)
    const lineHeight = parseFloat(styles.lineHeight) || 20
    const padding = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom)
    const maxHeight = lineHeight * INPUT_MAX_LINES + padding
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`
  }, [])

  useEffect(() => onAuthSessionChange(setAuthSession), [])

  useEffect(() => {
    const storedMessages = loadStoredMessages(storageKey)
    if (storedMessages) {
      setMessages(storedMessages)
      return
    }
    setMessages([createWelcomeMessage(chatRole)])
  }, [chatRole, storageKey])

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length !== 1 || prev[0]?.id !== WELCOME_ID) return prev
      return [createWelcomeMessage(chatRole)]
    })
  }, [chatRole])

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages))
    } catch {
      // ignore browser storage write errors
    }
  }, [messages, storageKey])

  useEffect(() => {
    scrollToBottom()
  }, [messages, loading, scrollToBottom])

  useEffect(() => {
    resizeInput()
  }, [input, resizeInput])

  useEffect(() => {
    sharedChatMemory.messages = messages
  }, [messages])

  useEffect(() => {
    sharedChatMemory.input = input
  }, [input])

  useEffect(() => {
    sharedChatMemory.showHintPanel = showHintPanel
  }, [showHintPanel])

  useEffect(() => {
    sharedChatMemory.attachNotice = attachNotice
  }, [attachNotice])

  const submitQuestion = useCallback(async (rawQuestion) => {
    const question = String(rawQuestion || '').trim()
    if (!question || loading) return

    lastFailedQuestionRef.current = question
    setShowHintPanel(false)
    setAttachNotice('')

    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: question,
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await sendAiChatMessage({ question, topK: 5 })
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: response?.answer || 'Em chưa có câu trả lời cho câu hỏi này.',
          sources: Array.isArray(response?.sources) ? response.sources : [],
        },
      ])
    } catch (error) {
      const friendly = error instanceof Error ? error.message : 'Không thể gửi câu hỏi lúc này.'
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'error',
          content: friendly,
          retryQuestion: question,
        },
      ])
    } finally {
      setLoading(false)
      requestAnimationFrame(() => {
        resizeInput()
        inputRef.current?.focus()
      })
    }
  }, [loading, resizeInput])

  const handleRetryLast = useCallback(() => {
    const q = lastFailedQuestionRef.current
    if (q) submitQuestion(q)
  }, [submitQuestion])

  const handleSubmit = useCallback((event) => {
    event.preventDefault()
    submitQuestion(input)
  }, [input, submitQuestion])

  const clearCurrentChat = useCallback(() => {
    const welcome = [createWelcomeMessage(chatRole)]
    setMessages(welcome)
    setInput('')
    setShowHintPanel(false)
    setAttachNotice('')
    try {
      localStorage.setItem(storageKey, JSON.stringify(welcome))
    } catch {
      // ignore browser storage write errors
    }
  }, [chatRole, storageKey])

  const exportCurrentChat = useCallback(() => {
    exportChatTranscript(messages)
  }, [messages])

  const handleAttachmentClick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleAttachmentChange = useCallback((event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setAttachNotice(`Đã chọn "${file.name}". Tính năng phân tích tệp sẽ sớm hỗ trợ PDF, Excel và ảnh chụp màn hình.`)
  }, [])

  const showWelcomeSuggestions = messages.length === 1 && messages[0]?.id === WELCOME_ID && !loading

  return {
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
    exportCurrentChat,
    handleAttachmentClick,
    handleAttachmentChange,
  }
}
