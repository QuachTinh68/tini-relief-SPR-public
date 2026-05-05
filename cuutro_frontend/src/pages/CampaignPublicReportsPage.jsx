import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import logo from '../assets/images/logos/logo.png'
import FloatingNavbar from '../components/shared/FloatingNavbar'
import Footer from '../components/landing/Footer'
import { authFetchJson } from '../features/auth/api/authHttp'
import { resolveApiMediaUrl } from '../features/common/utils/resolveApiMediaUrl'

export default function CampaignPublicReportsPage() {
  const { campaignId } = useParams()
  const [items, setItems] = useState([])
  const [activeId, setActiveId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    async function run() {
      if (!campaignId) return
      setLoading(true)
      setError('')
      try {
        const data = await authFetchJson(`/api/campaigns/${campaignId}/reports/public`, { method: 'GET' }, { skipAuth: true })
        const nextItems = Array.isArray(data) ? data : []
        if (!mounted) return
        setItems(nextItems)
        setActiveId((prev) => prev || (nextItems[0]?.id ?? ''))
      } catch (e) {
        if (!mounted) return
        setError(e?.message || 'Không thể tải báo cáo.')
        setItems([])
        setActiveId('')
      } finally {
        if (!mounted) return
        setLoading(false)
      }
    }
    run()
    return () => {
      mounted = false
    }
  }, [campaignId])

  const active = useMemo(() => items.find((x) => String(x?.id) === String(activeId)) ?? items[0] ?? null, [items, activeId])
  const campaignName = useMemo(() => items[0]?.campaignName || active?.campaignName || '', [items, active?.campaignName])
  const pdfUrl = useMemo(() => {
    const raw = active?.pdf?.fileUrl
    return raw ? resolveApiMediaUrl(raw) : ''
  }, [active?.pdf?.fileUrl])

  function getReportLabel(r) {
    const name = r?.campaignName
    if (name) return name
    const title = String(r?.title || '').trim()
    const idx = title.indexOf(':')
    if (idx >= 0 && idx < 40) return title.slice(idx + 1).trim() || title
    return title || 'Báo cáo'
  }

  return (
    <div className="cd-page">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />

      <main className="cd-main">
        <div className="cd-container" style={{ paddingTop: 28, paddingBottom: 42 }}>
          <div className="cd-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 28, fontWeight: 950, letterSpacing: '-0.02em' }}>{campaignName || 'Báo cáo chiến dịch'}</h2>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <Link className="cd-btn cd-btn--secondary" to={`/campaigns/${campaignId}`}>
                Quay lại chiến dịch
              </Link>
              {pdfUrl ? (
                <a className="cd-btn cd-btn--primary" href={pdfUrl} target="_blank" rel="noreferrer">
                  Mở PDF
                </a>
              ) : null}
            </div>
          </div>

          <div style={{ height: 14 }} />

          {loading ? <div className="cd-card">Đang tải báo cáo…</div> : null}
          {!loading && error ? <div className="cd-card" style={{ color: '#b91c1c' }}>{error}</div> : null}

          {!loading && !error && !items.length ? (
            <div className="cd-card" style={{ color: '#64748b' }}>
              Chiến dịch hiện chưa có báo cáo công khai.
            </div>
          ) : null}

          {!loading && !error && items.length ? (
            <section className="cd-card">
              <div style={{ fontWeight: 950, marginBottom: 8 }}>{active?.title || 'Báo cáo'}</div>
              {active?.summary ? <div style={{ color: '#64748b', fontSize: 13, marginBottom: 12 }}>{active.summary}</div> : null}

              {pdfUrl ? (
                <iframe title="Campaign report PDF" src={pdfUrl} style={{ width: '100%', height: 760, border: 0, background: '#fff' }} />
              ) : (
                <div style={{ color: '#64748b' }}>Không tìm thấy file PDF.</div>
              )}
            </section>
          ) : null}
        </div>
      </main>

      <Footer />
    </div>
  )
}

