import { useEffect, useMemo, useState } from 'react'
import { resolveApiMediaUrl } from '../../../../features/common/utils/resolveApiMediaUrl'
import {
  availableStatusText,
  formatDateTime,
  initials,
  skillCodeText,
  verifyStatusText,
} from '../../../../features/history/admin-users/utils/adminUsersUi'

function badgeClass(type, value) {
  if (type === 'role') return value === 'ADMIN' ? 'purple' : (value === 'VOLUNTEER' ? 'cyan' : 'gray')
  if (type === 'status') return value === 'ACTIVE' ? 'green' : (value === 'SUSPENDED' ? 'red' : 'gray')
  return value === 'VERIFIED' ? 'blue' : (value === 'PENDING' ? 'orange' : (value === 'NEED_MORE_INFO' ? 'orange' : (value === 'REJECTED' ? 'red' : 'gray')))
}

function badgeLabel(type, value) {
  if (type === 'role') return value
  if (type === 'status') return value === 'ACTIVE' ? 'HOẠT ĐỘNG' : (value === 'SUSPENDED' ? 'BỊ KHÓA' : 'ĐÃ XÓA')
  if (value === 'VERIFIED') return 'ĐÃ DUYỆT'
  if (value === 'PENDING') return 'CHỜ DUYỆT'
  if (value === 'NEED_MORE_INFO') return 'CẦN BỔ SUNG'
  if (value === 'REJECTED') return 'TỪ CHỐI'
  return 'KHÔNG ÁP DỤNG'
}

function display(value) {
  if (value == null) return '-'
  const text = String(value).trim()
  return text ? text : '-'
}

function displayOrMissing(value) {
  if (value == null) return 'Chưa có'
  const text = String(value).trim()
  return text ? text : 'Chưa có'
}

function formatVnd(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return 'Chưa có'
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(n))}đ`
}

function resolveEvidenceUrl(fileUrl) {
  const raw = String(fileUrl || '').trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  if (raw.startsWith('/media/')) return resolveApiMediaUrl(raw)
  if (raw.startsWith('/')) return resolveApiMediaUrl(raw)
  return resolveApiMediaUrl(`/media/${raw}`)
}

function Info({ label, value }) {
  return <div className="aum-info-box"><span>{label}</span><strong>{display(value)}</strong></div>
}

export default function AdminUsersDrawer({
  open,
  loading,
  error,
  detail,
  onClose,
  onEdit,
  onVerify,
  onSuspendToggle,
  onDelete,
  onOpenLightbox,
}) {
  const HISTORY_PAGE_SIZE = 5
  const [showMore, setShowMore] = useState(false)
  const [historyPage, setHistoryPage] = useState(0)
  const supportRequests = detail?.supportRequests || []

  useEffect(() => {
    setHistoryPage(0)
  }, [detail?.id])

  const historyTotalPages = useMemo(() => {
    return Math.max(1, Math.ceil(supportRequests.length / HISTORY_PAGE_SIZE))
  }, [supportRequests.length])

  const currentHistoryPage = Math.min(historyPage, historyTotalPages - 1)
  const pagedSupportRequests = useMemo(() => {
    const start = currentHistoryPage * HISTORY_PAGE_SIZE
    return supportRequests.slice(start, start + HISTORY_PAGE_SIZE)
  }, [currentHistoryPage, supportRequests])

  if (!open) return null
  return (
    <>
      <div className="aum-drawer-backdrop" onClick={onClose} />
      <aside className="aum-drawer">
        <div className="aum-drawer-head">
          <div>
            <div className="aum-drawer-title">Chi tiết tài khoản</div>
            <div className="aum-drawer-sub">
              {detail ? (
                <>
                  <span>{detail.code} · {String(detail.id || '').slice(0, 4)}...{String(detail.id || '').slice(-4)}</span>
                  <button type="button" className="aum-copy-btn" onClick={() => navigator.clipboard?.writeText(String(detail.id || ''))}>
                    <i className="fa-regular fa-copy" /> Copy ID
                  </button>
                </>
              ) : (
                <span>{loading ? 'Đang tải mã tài khoản…' : '-'}</span>
              )}
            </div>
          </div>
          <button type="button" className="aum-icon-btn" onClick={onClose}><i className="fa-solid fa-xmark" /></button>
        </div>
        <div className="aum-drawer-body">
          {loading ? <div className="aum-empty">Đang tải chi tiết tài khoản…</div> : null}
          {error ? <div className="aum-error">{error}</div> : null}
          {!loading && !error && !detail ? <div className="aum-empty">Không tìm thấy dữ liệu chi tiết.</div> : null}
          {!loading && !error && detail ? (
            <>
          <section className="aum-detail-hero">
            <div className="aum-detail-avatar">{initials(detail.fullName)}</div>
            <div>
              <div className="aum-detail-name">{display(detail.fullName)}</div>
              <div className="aum-detail-meta"><i className="fa-solid fa-envelope" /> {display(detail.email)} · <i className="fa-solid fa-phone" /> {display(detail.phone)}</div>
              <div className="aum-badge-row">
                <span className={`aum-badge ${badgeClass('role', detail.role)}`}>{badgeLabel('role', detail.role)}</span>
                <span className={`aum-badge ${badgeClass('status', detail.status)}`}>{badgeLabel('status', detail.status)}</span>
                {detail.volunteerProfile ? <span className={`aum-badge ${badgeClass('verify', detail.volunteerProfile.verifiedStatus)}`}>{badgeLabel('verify', detail.volunteerProfile.verifiedStatus)}</span> : null}
              </div>
            </div>
          </section>

          <section className="aum-section-card">
            <h3>Thông tin tài khoản</h3>
            <div className="aum-info-grid">
              <Info label="Ngày sinh" value={detail.dob} />
              <Info label="Địa chỉ" value={detail.addressText} />
              <Info label="Email" value={detail.email} />
              <Info label="Số điện thoại" value={detail.phone} />
              <Info label="Phiên đăng nhập" value="Chưa có" />
              <Info label="Login failed" value="Chưa có" />
              <Info label="Tạo lúc" value={display(formatDateTime(detail.createdAt))} />
              <Info label="Cập nhật" value={display(formatDateTime(detail.updatedAt))} />
            </div>
          </section>

          {detail.volunteerProfile ? (
            <section className="aum-section-card">
              <h3>Hồ sơ Tình nguyện viên</h3>
              <div className="aum-info-grid">
                <Info label="Trạng thái xác minh" value={verifyStatusText(detail.volunteerProfile.verifiedStatus)} />
                <Info label="Trạng thái sẵn sàng" value={availableStatusText(detail.volunteerProfile.availableStatus)} />
                <Info label="CCCD" value={detail.volunteerProfile.cccdNumber} />
                <Info label="GPLX" value={detail.volunteerProfile.driverLicenseNo} />
              </div>
              <div className="aum-summary-line"><span>Kỹ năng</span><strong>{display((detail.volunteerProfile.skillsCodes || []).map((code) => skillCodeText(code)).join(', '))}</strong></div>
              <div className="aum-summary-line"><span>Khu vực hoạt động</span><strong>{display((detail.volunteerProfile.areaCodes || []).join(', '))}</strong></div>
              <div className="aum-summary-line"><span>Ghi chú</span><strong>{displayOrMissing(detail.volunteerProfile.skillsNote)}</strong></div>
              <div className="aum-info-grid" style={{ marginTop: 10 }}>
                <Info label="Liên hệ khẩn cấp" value={`${displayOrMissing(detail.volunteerProfile.emergencyName)} · ${displayOrMissing(detail.volunteerProfile.emergencyPhone)}`} />
                <Info label="Cập nhật lần cuối" value={displayOrMissing(formatDateTime(detail.volunteerProfile.updatedAt))} />
              </div>
              <div className="aum-evidence-grid">
                {(detail.files || []).map((file) => (
                  <button key={file.id || file.fileUrl} type="button" className="aum-evidence-thumb" onClick={() => onOpenLightbox({ ...file, fileUrl: resolveEvidenceUrl(file.fileUrl) })}>
                    <div className="aum-thumb-box">
                      {String(file.mimeType || '').toLowerCase().startsWith('image/') ? (
                        <img
                          src={resolveEvidenceUrl(file.fileUrl)}
                          alt={display(file.originalName || file.fileUrl)}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }}
                        />
                      ) : (
                        <i className={`fa-regular ${String(file.mimeType).includes('pdf') ? 'fa-file-pdf' : 'fa-file-lines'}`} />
                      )}
                    </div>
                    <div className="aum-thumb-name">{display(file.originalName || file.fileUrl)}</div>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          <section className="aum-section-card">
            <h3>Hoạt động & rủi ro</h3>
            <div className="aum-info-grid">
              <Info label="Yêu cầu đã tạo" value={detail.activityStats?.requestsCount ?? 'Chưa có'} />
              <Info label="Lượt đóng góp" value={detail.activityStats?.donationsCount ?? 'Chưa có'} />
              <Info label="Tổng đóng góp" value={formatVnd(detail.activityStats?.totalDonatedAmount)} />
              <Info label="Nhiệm vụ Volunteer" value={detail.activityStats?.missionsCount ?? 'Chưa có'} />
            </div>
            <div className="aum-summary-line">
              <span>Ghi chú Admin</span>
              <strong>{displayOrMissing(detail.notes)}</strong>
            </div>
          </section>

          <section className="aum-section-card">
            <h3>Lịch sử yêu cầu hỗ trợ</h3>
            {supportRequests.length ? (
              <>
              <div className="aum-history-list">
                {pagedSupportRequests.map((item) => (
                  <div key={item.id} className="aum-history-item">
                    <strong>{display(item.code)} · {display(item.title)}</strong>
                    <span>{display(item.status)} · {display(item.severity)} · {display(formatDateTime(item.createdAt))}</span>
                  </div>
                ))}
              </div>
              <div className="aum-history-pagination">
                <button type="button" className="aum-page-btn" disabled={currentHistoryPage <= 0} onClick={() => setHistoryPage((p) => Math.max(0, p - 1))}>
                  Trước
                </button>
                <span>Trang {currentHistoryPage + 1}/{historyTotalPages}</span>
                <button
                  type="button"
                  className="aum-page-btn"
                  disabled={currentHistoryPage + 1 >= historyTotalPages}
                  onClick={() => setHistoryPage((p) => Math.min(historyTotalPages - 1, p + 1))}
                >
                  Sau
                </button>
              </div>
              </>
            ) : <div className="aum-sub">-</div>}
          </section>
            </>
          ) : null}
        </div>
        {detail ? <div className="aum-drawer-actions">
          <button type="button" className="aum-btn" onClick={onEdit}><i className="fa-solid fa-pen" /> Sửa</button>
          {detail.volunteerProfile && detail.volunteerProfile.verifiedStatus !== 'VERIFIED' ? (
            <button type="button" className="aum-btn aum-btn-light" onClick={onVerify}><i className="fa-solid fa-id-card-clip" /> Xác minh</button>
          ) : null}
          <div className="aum-drawer-more-wrap">
            <button type="button" className="aum-btn aum-btn-light" onClick={() => setShowMore((v) => !v)}>
              <i className="fa-solid fa-ellipsis-vertical" />
            </button>
            {showMore ? (
              <div className="aum-drawer-more">
                <button type="button" onClick={() => onSuspendToggle(detail.status === 'SUSPENDED')}>
                  {detail.status === 'SUSPENDED' ? 'Mở khóa' : 'Khóa'}
                </button>
                <button type="button" className="danger" onClick={onDelete}>Xóa</button>
              </div>
            ) : null}
          </div>
        </div> : null}
      </aside>
    </>
  )
}
