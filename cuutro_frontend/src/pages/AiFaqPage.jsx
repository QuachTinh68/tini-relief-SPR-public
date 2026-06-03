import logo from '../assets/images/logos/logo.png'
import AiChatPanel from '../components/ai-chat/AiChatPanel'
import Footer from '../components/landing/Footer'
import FloatingNavbar from '../components/shared/FloatingNavbar'

import '../assets/styles/layout/publicPageShell.css'
import '../assets/styles/ai-chat/AiChatWidget.css'
import '../assets/styles/ai-chat/AiFaqPage.css'

export default function AiFaqPage() {
  return (
    <div className="cl-page-shell">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />

      <main className="ai-faq-page">
        <div className="ai-faq-page__intro">
          <h1>Hỏi đáp cùng AI</h1>
          <p>
            Trò chuyện trực tiếp với trợ lý AI TiNi Relief để được hướng dẫn về chiến dịch,
            quyên góp, tình nguyện và các quy trình trên nền tảng.
          </p>
        </div>

        <AiChatPanel variant="page" autoFocus />
      </main>

      <Footer />
    </div>
  )
}
