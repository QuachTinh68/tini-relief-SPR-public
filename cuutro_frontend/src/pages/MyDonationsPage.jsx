import { useEffect, useMemo, useState } from 'react'
import FloatingNavbar from '../components/shared/FloatingNavbar'
import Footer from '../components/landing/Footer'
import logo from '../assets/images/logos/logo.png'
import { resolveClientErrorMessage } from '../features/common/utils/apiError'
import DonationSummaryCards from '../features/my-donations/components/DonationSummaryCards'
import DonationFilters from '../features/my-donations/components/DonationFilters'
import CampaignDonationCard from '../features/my-donations/components/CampaignDonationCard'
import DonationRecordsTable from '../features/my-donations/components/DonationRecordsTable'
import { buildMyDonationsViewModel } from '../features/my-donations/utils/myDonationsMapper'
import { useMyDonationsQuery, useMyDonationSummaryQuery } from '../features/donations/hooks/useMyDonationsQuery'
import '../features/my-donations/styles/myDonations.css'

export default function MyDonationsPage() {
  const CAMPAIGNS_PER_PAGE = 2
  const RECORDS_PER_PAGE = 10
  const [filters, setFilters] = useState({
    tab: 'campaign',
    query: '',
    status: 'all',
    timeRange: 'all',
    sortBy: 'newest',
  })
  const [viewMode, setViewMode] = useState('campaign')
  const [campaignPage, setCampaignPage] = useState(1)
  const [recordsPage, setRecordsPage] = useState(1)

  const {
    data: rows = [],
    isPending: loading,
    isError,
    error,
  } = useMyDonationsQuery()
  const { data: summaryFromDb } = useMyDonationSummaryQuery()

  const viewModel = useMemo(() => buildMyDonationsViewModel(rows, filters), [rows, filters])
  const totalCampaignPages = useMemo(
    () => Math.max(1, Math.ceil((viewModel.campaigns?.length || 0) / CAMPAIGNS_PER_PAGE)),
    [viewModel.campaigns],
  )
  const pagedCampaigns = useMemo(() => {
    const start = (campaignPage - 1) * CAMPAIGNS_PER_PAGE
    return (viewModel.campaigns || []).slice(start, start + CAMPAIGNS_PER_PAGE)
  }, [viewModel.campaigns, campaignPage])
  const totalRecordsPages = useMemo(
    () => Math.max(1, Math.ceil((viewModel.entries?.length || 0) / RECORDS_PER_PAGE)),
    [viewModel.entries],
  )
  const pagedRecords = useMemo(() => {
    const start = (recordsPage - 1) * RECORDS_PER_PAGE
    return (viewModel.entries || []).slice(start, start + RECORDS_PER_PAGE)
  }, [viewModel.entries, recordsPage])
  const statusOptions = useMemo(() => {
    // USER view: filter by UI statuses (registered/approved/shipping/delivered/cancelled),
    // not raw DB donation status codes.
    const statuses = new Set(
      (viewModel.entries || [])
        .map((e) => String(e?.status || '').trim().toLowerCase())
        .filter(Boolean),
    )
    const order = ['delivered', 'shipping', 'approved', 'registered', 'cancelled']
    return [...statuses].sort((a, b) => order.indexOf(a) - order.indexOf(b))
  }, [viewModel.entries])

  function updateFilters(partial) {
    setFilters((current) => ({ ...current, ...partial }))
    setCampaignPage(1)
    setRecordsPage(1)
  }

  function resetFilters() {
    setFilters({
      tab: 'campaign',
      query: '',
      status: 'all',
      timeRange: 'all',
      sortBy: 'newest',
    })
    setCampaignPage(1)
    setRecordsPage(1)
  }

  useEffect(() => {
    setCampaignPage((prev) => Math.min(prev, totalCampaignPages))
  }, [totalCampaignPages])

  useEffect(() => {
    setRecordsPage((prev) => Math.min(prev, totalRecordsPages))
  }, [totalRecordsPages])

  return (
    <div className="cd-page">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />

      <main className="cd-main md-main">
        <section className="md-page">
          <h2 className="md-title">Ủng hộ của tôi</h2>

          {loading ? <div className="md-empty">Đang tải…</div> : null}
          {!loading && isError ? <div style={{ color: '#c81e1e' }}>{resolveClientErrorMessage(error, 'Không thể tải danh sách ủng hộ của tôi.')}</div> : null}

          {!loading && !isError ? (
            <>
              <DonationSummaryCards summary={summaryFromDb || viewModel.summary} />

              <section className="md-controls">
                <DonationFilters
                  filters={filters}
                  onChange={updateFilters}
                  onReset={resetFilters}
                  statusOptions={statusOptions}
                />
                <div className="md-view-switch">
                  <button
                    type="button"
                    className={`md-view-btn ${viewMode === 'campaign' ? 'active' : ''}`}
                    onClick={() => {
                      setViewMode('campaign')
                      setCampaignPage(1)
                      setRecordsPage(1)
                    }}
                  >
                    Xem theo chiến dịch
                  </button>
                  <button
                    type="button"
                    className={`md-view-btn ${viewMode === 'records' ? 'active' : ''}`}
                    onClick={() => {
                      setViewMode('records')
                      setCampaignPage(1)
                      setRecordsPage(1)
                    }}
                  >
                    Xem theo từng lần ủng hộ
                  </button>
                </div>
              </section>

              <section className="md-body-card">
                {viewMode === 'campaign' ? (
                  viewModel.campaigns.length ? (
                    pagedCampaigns.map((campaign) => (
                      <CampaignDonationCard key={campaign.campaignId || campaign.campaignName} campaign={campaign} />
                    ))
                  ) : (
                    <div className="md-empty">Không có dữ liệu phù hợp với bộ lọc.</div>
                  )
                ) : (
                  <DonationRecordsTable entries={pagedRecords} />
                )}
                {viewMode === 'campaign' && viewModel.campaigns.length > CAMPAIGNS_PER_PAGE ? (
                  <div className="md-campaign-pagination">
                    <button
                      type="button"
                      className="md-page-btn"
                      onClick={() => setCampaignPage((p) => Math.max(1, p - 1))}
                      disabled={campaignPage <= 1}
                    >
                      Trước
                    </button>
                    <span className="md-page-indicator">Trang {campaignPage}/{totalCampaignPages}</span>
                    <button
                      type="button"
                      className="md-page-btn"
                      onClick={() => setCampaignPage((p) => Math.min(totalCampaignPages, p + 1))}
                      disabled={campaignPage >= totalCampaignPages}
                    >
                      Sau
                    </button>
                  </div>
                ) : null}
                {viewMode === 'records' && viewModel.entries.length > RECORDS_PER_PAGE ? (
                  <div className="md-campaign-pagination">
                    <button
                      type="button"
                      className="md-page-btn"
                      onClick={() => setRecordsPage((p) => Math.max(1, p - 1))}
                      disabled={recordsPage <= 1}
                    >
                      Trước
                    </button>
                    <span className="md-page-indicator">Trang {recordsPage}/{totalRecordsPages}</span>
                    <button
                      type="button"
                      className="md-page-btn"
                      onClick={() => setRecordsPage((p) => Math.min(totalRecordsPages, p + 1))}
                      disabled={recordsPage >= totalRecordsPages}
                    >
                      Sau
                    </button>
                  </div>
                ) : null}
              </section>
            </>
          ) : null}
        </section>
        <Footer />
      </main>
    </div>
  )
}

