import { Component } from 'react'
import PropTypes from 'prop-types'

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('AppErrorBoundary', error, errorInfo)
  }

  render() {
    const { hasError, error } = this.state
    const { children } = this.props

    if (!hasError) return children

    const msg = error?.message || String(error || '')

    return (
      <div
        style={{
          minHeight: '60vh',
          display: 'grid',
          placeItems: 'center',
          padding: 24,
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ maxWidth: 480, textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.25rem', margin: '0 0 12px' }}>Đã xảy ra lỗi</h1>
          <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: 14 }}>
            Ứng dụng gặp sự cố không mong muốn. Bạn có thể tải lại trang hoặc thử lại sau.
          </p>
          {msg ? (
            <pre
              style={{
                textAlign: 'left',
                fontSize: 12,
                padding: 12,
                borderRadius: 8,
                background: '#f1f5f9',
                overflow: 'auto',
                maxHeight: 160,
              }}
            >
              {msg}
            </pre>
          ) : null}
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              marginTop: 20,
              padding: '10px 18px',
              borderRadius: 10,
              border: '1px solid #cbd5e1',
              background: '#fff',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Tải lại trang
          </button>
        </div>
      </div>
    )
  }
}

AppErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
}
