import PropTypes from 'prop-types'

export default function NotificationPanel({ items, onRead, variant, limit }) {
  const raw = items || []
  const list = typeof limit === 'number' ? raw.slice(0, limit) : raw
  const rootClass = variant === 'dropdown' ? 'vdb-notif vdb-notif--dropdown' : 'vdb-notif'
  return (
    <div className={rootClass}>
      <h4>Thông báo</h4>
      <div className="vdb-notif-list">
        {list.map((n) => (
          <button key={n.id} type="button" className={`vdb-notif-item ${n.unread ? 'unread' : ''}`} onClick={() => onRead(n.id)}>
            <strong>{n.title}</strong>
            <small>{n.body || 'Không có nội dung'}</small>
          </button>
        ))}
      </div>
    </div>
  )
}

NotificationPanel.propTypes = {
  items: PropTypes.arrayOf(PropTypes.object),
  onRead: PropTypes.func.isRequired,
  variant: PropTypes.oneOf(['inline', 'dropdown']),
  /** Giới hạn số dòng (vd. tổng quan cũ 6 dòng); không truyền = hiển thị hết */
  limit: PropTypes.number,
}
NotificationPanel.defaultProps = { items: [], variant: 'inline', limit: undefined }

