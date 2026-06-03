import { BrowserRouter } from 'react-router-dom'

import AppErrorBoundary from './components/common/AppErrorBoundary'
import AiChatWidget from './components/ai-chat/AiChatWidget'
import ScrollToTop from './components/routing/ScrollToTop'
import { AppRoutes } from './routes'

function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <AppRoutes />
        <AiChatWidget />
      </BrowserRouter>
    </AppErrorBoundary>
  )
}

export default App
