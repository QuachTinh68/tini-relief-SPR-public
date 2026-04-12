import { useState } from 'react'

import logo from '../assets/images/logos/logo_KL_tn.png'
import FloatingNavbar from '../components/shared/FloatingNavbar'
import CampaignMapCanvas from '../features/campaign-map/components/CampaignMapCanvas'
import CampaignMapFilters from '../features/campaign-map/components/CampaignMapFilters'
import CampaignMapSidePanel from '../features/campaign-map/components/CampaignMapSidePanel'
import { useCampaignMap } from '../features/campaign-map/hooks/useCampaignMap'

import '../features/campaign-map/styles/campaignMap.css'

export default function CampaignMapPage() {
  const [selectedItem, setSelectedItem] = useState(null)
  const {
    loading,
    error,
    items,
    visibleItems,
    summary,
    searchText,
    setSearchText,
    categories,
    toggleCategory,
    status,
    setStatus,
    setBounds,
  } = useCampaignMap()

  return (
    <div className="cm-page">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />

      <section className="cm-container">
        <div className="cm-map-shell">
          <CampaignMapCanvas
            items={items}
            selectedId={selectedItem?.id || null}
            onSelectItem={setSelectedItem}
            onBoundsChange={setBounds}
          />

          <div className="cm-overlay-top">
            <CampaignMapFilters
              searchText={searchText}
              onSearchTextChange={setSearchText}
              categories={categories}
              onToggleCategory={toggleCategory}
              status={status}
              onStatusChange={setStatus}
            />
          </div>

          {error ? <div className="cm-banner-error">{error}</div> : null}
          {loading ? <div className="cm-banner-loading">Đang tải dữ liệu bản đồ chiến dịch...</div> : null}

          <CampaignMapSidePanel
            selectedItem={selectedItem}
            summary={summary}
            visibleItems={visibleItems}
            totalVisible={visibleItems.length}
            onSelectItem={setSelectedItem}
          />
        </div>
      </section>
    </div>
  )
}
