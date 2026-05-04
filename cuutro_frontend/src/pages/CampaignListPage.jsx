import { useCallback } from 'react'
import logo from '../assets/images/logos/logo.png'
import Footer from '../components/landing/Footer'
import FloatingNavbar from '../components/shared/FloatingNavbar'
import CampaignListFilters from '../features/campaign-list/components/CampaignListFilters'
import CampaignListSection from '../features/campaign-list/components/CampaignListSection'
import useCampaignList from '../features/campaign-list/hooks/useCampaignList'

import '../features/campaign-list/styles/campaignList.css'

export default function CampaignListPage() {
  const {
    apiError,
    campaigns,
    categoryFilter,
    currentPage,
    fetchCampaigns,
    loading,
    pageSize,
    searchText,
    setCategoryFilter,
    setCurrentPage,
    setSearchText,
    setStatusFilter,
    statusFilter,
    totalElements,
    totalPages,
  } = useCampaignList()

  const showAllCampaigns = useCallback(() => {
    fetchCampaigns({ status: 'all', category: 'all', search: '', page: 0 })
  }, [fetchCampaigns])

    return (
    <div className="cl-page-shell">
        <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />

      <CampaignListFilters
        searchText={searchText}
        statusFilter={statusFilter}
        categoryFilter={categoryFilter}
        loading={loading}
        onSearchTextChange={setSearchText}
        onStatusFilterChange={setStatusFilter}
        onCategoryFilterChange={setCategoryFilter}
        onSubmit={() => fetchCampaigns({ page: 0 })}
      />

      <CampaignListSection
        campaigns={campaigns}
        loading={loading}
        apiError={apiError}
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        pageSize={pageSize}
        onShowAllCampaigns={showAllCampaigns}
        onPageChange={(page) => {
          setCurrentPage(page)
          fetchCampaigns({ page })
        }}
      />

        <Footer />
      </div>
  )
  }
  