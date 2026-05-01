import PropTypes from 'prop-types'

export default function NotificationPanel({ items, onRead }) {
  return (
    <div className="vdb-notif">
      <h4>Thông báo</h4>
      <div className="vdb-notif-list">
        {(items || []).slice(0, 6).map((n) => (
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
}
NotificationPanel.defaultProps = { items: [] }

