import { BrowserRouter } from 'react-router-dom'

import AppErrorBoundary from './components/common/AppErrorBoundary'
import { AppRoutes } from './routes'

function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppErrorBoundary>
  )
}

export default App
