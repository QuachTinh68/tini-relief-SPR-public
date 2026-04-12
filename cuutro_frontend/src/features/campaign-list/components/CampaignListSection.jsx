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
        <div className="cl-empty-state">
          <strong>Không tìm thấy chiến dịch phù hợp.</strong>
          <span>Thử đổi từ khóa, trạng thái hoặc loại chiến dịch để xem thêm kết quả.</span>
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
