import { Link } from 'react-router-dom'

import PaginationControls from '../common/PaginationControls'
import SearchInput from '../common/SearchInput'
import StatusPill from '../common/StatusPill'

const TAB_OPTIONS = [
  { id: 'pending', label: 'Chờ xác nhận' },
  { id: 'shipping', label: 'Đang vận chuyển' },
  { id: 'done', label: 'Đã nhận / Hoàn thành' },
  { id: 'rejected', label: 'Từ chối / Đã hủy' },
]

const KIND_OPTIONS = [
  { id: 'ALL', label: 'Tất cả loại hỗ trợ' },
  { id: 'ITEM', label: 'Hiện vật' },
  { id: 'SERVICE', label: 'Phương tiện / Dịch vụ' },
  { id: 'ASSET', label: 'Tài sản' },
  { id: 'CASH', label: 'Tiền mặt' },
]

export default function ProcessSection({
  tab, onTabChange, kind, onKindChange, q, onQChange, page, size, total, rows,
  onPageChange,
}) {
  return (
    <article className="adn-panel">
      <div className="adn-toolbar">
        <div className="adn-tabs">
          {TAB_OPTIONS.map((t) => (
            <button key={t.id} type="button" className={tab === t.id ? 'active' : ''} onClick={() => onTabChange(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="adn-filters">
          <select value={kind} onChange={(e) => onKindChange(e.target.value)}>
            {KIND_OPTIONS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
          </select>
          <SearchInput value={q} onChange={onQChange} placeholder="Tìm chiến dịch / mã đóng góp / người đóng góp..." />
        </div>
      </div>

      <div className="adn-table">
        <div className="adn-head">
          <div>Phiếu đóng góp</div>
          <div>Hạng mục</div>
          <div>Số mục</div>
          <div>Trạng thái</div>
          <div>Thông tin</div>
          <div>Thao tác</div>
        </div>
        {rows.map((row) => (
          <div className="adn-row" key={row.donationId}>
            <div>
              <strong>{row.donorName}</strong>
              <div className="adn-sub">{row.donationCode}</div>
              <div className="adn-sub">{row.campaignName}</div>
            </div>
            <div className="adn-items">
              {row.items?.slice(0, 3)?.map((it) => (
                <div key={it.itemId}>{it.itemName} <span>{Math.round(Number(it.pledgedQty || 0))} {it.unit || ''}</span></div>
              ))}
              {(row.items?.length || 0) > 3 ? <div>...và {row.items.length - 3} hạng mục khác</div> : null}
            </div>
            <div>{row.itemCount}</div>
            <div><StatusPill code={row.statusCode} /></div>
            <div>
              <div className="adn-sub">{row.createdAt}</div>
              <div className="adn-sub">{row.supportKinds}</div>
            </div>
            <div className="adn-actions">
              <Link className="adn-btn" to={`/admin/donations/${row.donationId}`}>Xem</Link>
            </div>
          </div>
        ))}
        {!rows.length ? <div className="adn-empty">Không có dữ liệu phù hợp.</div> : null}
      </div>

      <PaginationControls page={page} size={size} total={total} onPageChange={onPageChange} />
    </article>
  )
}
