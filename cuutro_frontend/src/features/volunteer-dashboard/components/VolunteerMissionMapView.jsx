import { useEffect, useMemo, useState } from 'react'

import CampaignMapCanvas from '../../campaign-map/components/CampaignMapCanvas'
import { useVolunteerMissionMap } from '../hooks/useVolunteerMissionMap'

import VolunteerMissionMapSidePanel from './VolunteerMissionMapSidePanel'

import '../../campaign-map/styles/campaignMap.css'
import '../styles/volunteerMissionMap.css'

export default function VolunteerMissionMapView() {
  const [selectedItem, setSelectedItem] = useState(null)
  const {
    loading,
    error,
    items,
    visibleItems,
    summary,
    searchText,
    setSearchText,
    setBounds,
    showCampaigns,
    showRequests,
    setShowCampaigns,
    setShowRequests,
    filterBlocksAll,
    hasSearchMatches,
  } = useVolunteerMissionMap()

  useEffect(() => {
    setSelectedItem((prev) => {
      if (!prev) return prev
      return items.some((x) => x.id === prev.id) ? prev : null
    })
  }, [items])

  const sortedVisible = useMemo(() => {
    return [...visibleItems].sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'campaign' ? -1 : 1
      return String(a.title || '').localeCompare(String(b.title || ''), 'vi')
    })
  }, [visibleItems])

  return (
    <section className="vdb-mission-map">
      <header className="vdb-mission-map-head">
        <h2>Bản đồ nhiệm vụ</h2>
        <p className="vdb-muted">
          Chiến dịch đang gây quỹ gắn điểm tập kết của bạn và các yêu cầu cứu trợ được giao xác minh (có vị trí).
        </p>
        <div className="vdb-mission-map-legend" aria-hidden="true">
          <span><i className="is-campaign" /> Chiến dịch</span>
          <span><i className="is-request" /> Yêu cầu cứu trợ</span>
        </div>
      </header>

      <div className="vdb-mission-map-shell cm-map-shell">
        <CampaignMapCanvas
          items={items}
          selectedId={selectedItem?.id || null}
          onSelectItem={setSelectedItem}
          onBoundsChange={setBounds}
        />

        <div className="cm-overlay-top vdb-mission-map-overlay">
          <div className="cm-toolbar">
            <div className="cm-toolbar__search vdb-mission-map-search">
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
              <input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Tìm theo tên, địa chỉ, mã…"
                aria-label="Tìm trên bản đồ nhiệm vụ"
              />
            </div>
          </div>
        </div>

        {error ? <div className="cm-banner-error">{error}</div> : null}
        {loading ? <div className="cm-banner-loading">Đang tải bản đồ nhiệm vụ…</div> : null}

        <VolunteerMissionMapSidePanel
          selectedItem={selectedItem}
          summary={summary}
          visibleItems={sortedVisible}
          totalVisible={visibleItems.length}
          onSelectItem={setSelectedItem}
          showCampaigns={showCampaigns}
          showRequests={showRequests}
          onToggleCampaigns={() => setShowCampaigns((v) => !v)}
          onToggleRequests={() => setShowRequests((v) => !v)}
          filterBlocksAll={filterBlocksAll}
          hasSearchMatches={hasSearchMatches}
        />
      </div>
    </section>
  )
}
