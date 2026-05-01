import PropTypes from 'prop-types'

export default function AdminReminderList({ reminders }) {
  return (
    <article className="vdb-card">
      <div className="vdb-card-head"><h3>Nhắc việc từ Admin</h3></div>
      <div className="vdb-note-list">
        {(reminders || []).map((it) => (
          <div className="vdb-note-item" key={`${it.title}-${it.atTime}`}>
            <strong>{it.title}</strong>
            <small>{it.note}</small>
          </div>
        ))}
      </div>
    </article>
  )
}

AdminReminderList.propTypes = { reminders: PropTypes.arrayOf(PropTypes.object) }
AdminReminderList.defaultProps = { reminders: [] }

