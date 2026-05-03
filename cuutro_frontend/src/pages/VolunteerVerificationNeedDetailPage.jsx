import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '../features/common/queryKeys'
import VolunteerDashboardShell from '../features/volunteer-dashboard/layouts/VolunteerDashboardShell'
import { fetchVolunteerVerificationDetail } from '../features/volunteer-verification/api/volunteerVerificationApi'
import { formatNeedValueLine, needKindCode } from '../features/volunteer-verification/utils/needDisplay'
import '../features/volunteer-verification/styles/volunteerVerification.css'

function formatDateTimeVi(value) {
  if (!value) return '—'
  const dt = new Date(value)
  if (Number.isNaN(dt.getTime())) return String(value)
  return dt.toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function VolunteerVerificationNeedDetailPage() {
  const { requestId, needId } = useParams()

  const detailQuery = useQuery({
    queryKey: queryKeys.volunteer.verificationDetail(requestId),
    queryFn: () => fetchVolunteerVerificationDetail(requestId),
    enabled: Boolean(requestId),
  })

  const detail = detailQuery.data
  const need = detail?.needs?.find((n) => String(n.id) === String(needId))

  let body
  if (detailQuery.isPending) {
    body = (
      <div className="vvr-need-detail-page vvr-need-detail-page--shell">
        <p className="vvr-state">Đang tải…</p>
      </div>
    )
  } else if (detailQuery.isError || !detail) {
    body = (
      <div className="vvr-need-detail-page vvr-need-detail-page--shell">
        <p className="vvr-state error">Không tải được yêu cầu.</p>
        <Link to="/volunteer/dashboard?tab=verify" className="vvr-need-detail-back">← Quay lại</Link>
      </div>
    )
  } else if (!need) {
    body = (
      <div className="vvr-need-detail-page vvr-need-detail-page--shell">
        <p className="vvr-state error">Không tìm thấy nhu cầu này trong yêu cầu.</p>
        <Link to="/volunteer/dashboard?tab=verify" className="vvr-need-detail-back">← Quay lại xác minh</Link>
      </div>
    )
  } else {
    const titleName = String(need.name || '').trim() || '—'
    const valueLine = formatNeedValueLine(need)
    const noteText = String(need.note || '').trim()
    const endDeadline = detail.dueAt || detail.deadline

    body = (
      <div className="vvr-need-detail-page vvr-need-detail-page--shell">
        <header className="vvr-need-detail-header">
          <Link to={`/volunteer/verification/${requestId}`} className="vvr-need-detail-back">
            <i className="fa-solid fa-arrow-left" /> Quay lại chi tiết yêu cầu
          </Link>
          <div className="vvr-need-detail-eyebrow">{detail.code} · {detail.title}</div>
          <h1 className="vvr-need-detail-title">
            {needKindCode(need.kind)} · {titleName}
          </h1>
          <p className="vvr-need-detail-sub">
            Chi tiết nhu cầu trong yêu cầu cứu trợ — theo dõi riêng từng hạng mục trước khi có chiến dịch hỗ trợ.
          </p>
        </header>

        <div className="vvr-need-detail-grid">
          <section className="vvr-need-detail-panel">
            <h2>Số liệu &amp; ghi chú</h2>
            <dl className="vvr-need-detail-dl">
              <div>
                <dt>Loại nhu cầu</dt>
                <dd>{needKindCode(need.kind)}</dd>
              </div>
              <div>
                <dt>Giá trị / số lượng</dt>
                <dd>{valueLine || '—'}</dd>
              </div>
              <div>
                <dt>Ghi chú nhu cầu</dt>
                <dd>{noteText || '—'}</dd>
              </div>
            </dl>
          </section>

          <section className="vvr-need-detail-panel">
            <h2>Ngữ cảnh yêu cầu</h2>
            <ul className="vvr-need-detail-context">
              <li><strong>Địa bàn:</strong> {detail.addressText || '—'}</li>
              <li><strong>Trạng thái yêu cầu:</strong> {detail.status || '—'}</li>
              <li><strong>Hạn xác minh (nếu có):</strong> {formatDateTimeVi(endDeadline)}</li>
            </ul>
            {detail.description ? (
              <p className="vvr-need-detail-desc"><strong>Mô tả tình huống:</strong> {detail.description}</p>
            ) : null}
          </section>

          <section className="vvr-need-detail-panel vvr-need-detail-panel--note">
            <h2>Chiến dịch cứu trợ</h2>
            <p>
              Mỗi nhu cầu có thể được Admin chuyển thành hoặc gắn với một chiến dịch sau khi xác minh.
              Trang này giúp bạn tập trung một hạng mục; phần báo cáo tổng thể vẫn nằm ở màn hình xác minh chính của yêu cầu.
            </p>
          </section>
        </div>
      </div>
    )
  }

  return (
    <VolunteerDashboardShell activeMenu="verify">
      {body}
    </VolunteerDashboardShell>
  )
}
