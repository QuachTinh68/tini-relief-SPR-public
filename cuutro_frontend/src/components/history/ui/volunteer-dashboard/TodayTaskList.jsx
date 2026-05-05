import PropTypes from 'prop-types'
import { useNavigate } from 'react-router-dom'

function typeLabelVi(code) {
  const c = String(code || '').toUpperCase()
  if (c === 'FIELD_VERIFY') return 'Xác minh'
  if (c === 'RECEIPT') return 'Tiếp nhận'
  if (c === 'FIELD_REPORT') return 'Hiện trường'
  if (c === 'RETURN_HANDOVER') return 'Hoàn trả'
  return code || '—'
}

function statusLabelVi(code) {
  const c = String(code || '').toUpperCase()
  if (c === 'ASSIGNED') return 'Đã phân công'
  if (c === 'IN_PROGRESS' || c === 'WORKING') return 'Đang xử lý'
  if (c === 'SUBMITTED') return 'Đã gửi Admin'
  if (c === 'APPROVED' || c === 'ADMIN_VERIFIED' || c === 'VERIFIED') return 'Đã duyệt'
  if (c === 'NEED_MORE_INFO' || c === 'WAITING_MORE_INFO') return 'Cần bổ sung'
  if (c === 'REJECTED' || c === 'CANCELLED') return 'Từ chối'
  if (c === 'CLOSED' || c === 'COMPLETED' || c === 'CONFIRMED') return 'Hoàn tất'
  return code || '—'
}

function toTaskHref(task) {
  const type = String(task?.type || '').toUpperCase()
  const refId = task?.refId
  if (type === 'FIELD_VERIFY' && refId) return `/volunteer/verification/${refId}`
  if (type === 'RECEIPT') return '/volunteer/dashboard?tab=assigned-campaigns'
  if (type === 'FIELD_REPORT') return '/volunteer/dashboard?tab=map'
  if (type === 'RETURN_HANDOVER') return '/volunteer/dashboard?tab=schedule'
  return '/volunteer/dashboard'
}

export default function TodayTaskList({ tasks }) {
  const navigate = useNavigate()
  if (!tasks?.length) return <article className="vdb-card"><div className="vdb-empty">Không có nhiệm vụ phù hợp</div></article>
  return (
    <article className="vdb-card">
      <div className="vdb-card-head"><h3>Việc cần xử lý hôm nay</h3></div>
      <div className="vdb-task-list">
        {tasks.map((task) => (
          <div
            className="vdb-task-item"
            key={task.id}
            role="button"
            tabIndex={0}
            onClick={() => navigate(toTaskHref(task))}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') navigate(toTaskHref(task))
            }}
            title="Mở chi tiết"
          >
            <div>
              <strong>{task.title}</strong>
              <small>{typeLabelVi(task.type)} · {statusLabelVi(task.status)}</small>
            </div>
          </div>
        ))}
      </div>
    </article>
  )
}

TodayTaskList.propTypes = {
  tasks: PropTypes.arrayOf(PropTypes.object),
  onTaskAction: PropTypes.func,
  loading: PropTypes.bool,
}
TodayTaskList.defaultProps = { tasks: [], loading: false }

