import PropTypes from 'prop-types'

export default function TodayTaskList({ tasks, onTaskAction, loading }) {
  if (!tasks?.length) return <article className="vdb-card"><div className="vdb-empty">Không có nhiệm vụ phù hợp</div></article>
  return (
    <article className="vdb-card">
      <div className="vdb-card-head"><h3>Việc cần xử lý hôm nay</h3></div>
      <div className="vdb-task-list">
        {tasks.map((task) => (
          <div className="vdb-task-item" key={task.id}>
            <div>
              <strong>{task.title}</strong>
              <small>{task.type} - {task.status}</small>
            </div>
            <div className="vdb-task-actions">
              <button disabled={loading} onClick={() => onTaskAction(task.id, 'accept')} type="button">Nhận</button>
              <button disabled={loading} onClick={() => onTaskAction(task.id, 'start')} type="button">Bắt đầu</button>
              <button disabled={loading} onClick={() => onTaskAction(task.id, 'submit')} type="button">Gửi báo cáo</button>
            </div>
          </div>
        ))}
      </div>
    </article>
  )
}

TodayTaskList.propTypes = {
  tasks: PropTypes.arrayOf(PropTypes.object),
  onTaskAction: PropTypes.func.isRequired,
  loading: PropTypes.bool,
}
TodayTaskList.defaultProps = { tasks: [], loading: false }

