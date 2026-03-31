import { memo } from 'react'

import {
  CATEGORY_OPTIONS,
  STATUS_OPTIONS,
} from '../data/campaignListData'

function CampaignListFilters({
  searchText,
  statusFilter,
  categoryFilter,
  loading,
  onSearchTextChange,
  onStatusFilterChange,
  onCategoryFilterChange,
  onSubmit,
}) {
  return (
    <div className="cl-container cl-hero">
      <div className="cl-search-panel">
        <div className="cl-search-grid">
          <div className="cl-field">
            <input
              value={searchText}
              onChange={(event) => onSearchTextChange(event.target.value)}
              placeholder="Cứu trợ lũ, Huế, Quảng Nam..."
            />
          </div>

          <div className="cl-field">
            <select
              value={statusFilter}
              onChange={(event) => onStatusFilterChange(event.target.value)}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="cl-field">
            <select
              value={categoryFilter}
              onChange={(event) => onCategoryFilterChange(event.target.value)}
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <button className="cl-primary-btn" type="button" onClick={onSubmit} disabled={loading}>
            {loading ? 'Đang tải...' : 'Tìm chiến dịch'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default memo(CampaignListFilters)
