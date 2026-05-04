import { memo } from 'react'

import CampaignCard from './CampaignCard'
import CampaignPagination from './CampaignPagination'

function CampaignListSection({
  campaigns,
  loading,
  apiError,
  currentPage,
  totalPages,
  totalElements,
  pageSize,
  onPageChange,
  onShowAllCampaigns,
}) {
  return (
    <section className="cl-container cl-section">
      <div className="cl-section-header">
        <div>
          <h2>Danh sách chiến dịch</h2>
          {loading ? <p className="cl-section-note">Đang tải dữ liệu chiến dịch...</p> : null}
          {!loading && apiError ? <p className="cl-section-note cl-section-note--error">{apiError}</p> : null}
        </div>
      </div>

      <div className="cl-campaign-grid">
        {campaigns.map((campaign) => (
          <CampaignCard key={campaign.id} campaign={campaign} />
        ))}
      </div>
      {!loading && !apiError && campaigns.length === 0 ? (
        <div className="cl-empty-state" role="status">
          <div className="cl-empty-state-icon-wrap" aria-hidden="true">
            <i className="fa-solid fa-magnifying-glass" />
          </div>
          <h3 className="cl-empty-state-title">Không tìm thấy chiến dịch phù hợp.</h3>
          <p className="cl-empty-state-desc">
            Thử đổi từ khóa, trạng thái hoặc loại chiến dịch để xem thêm kết quả.
          </p>
          {onShowAllCampaigns ? (
            <button
              type="button"
              className="cl-primary-btn cl-empty-reset-btn"
              disabled={loading}
              onClick={onShowAllCampaigns}
            >
              Xem tất cả chiến dịch
            </button>
          ) : null}
        </div>
      ) : null}

      <CampaignPagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        pageSize={pageSize}
        onPageChange={onPageChange}
      />
    </section>
  )
}

export default memo(CampaignListSection)
