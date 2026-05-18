import AidCard from '../shared/AidCard'
import EmptyState from '../widgets/EmptyState'

export default function TodayTasksSection({ items = [] }) {
  return (
    <AidCard title="Việc cần xử lý hôm nay" className="ad-col-6 ad-today-tasks-card">
      {items.length ? (
        <>
          <div className="ad-task-list ad-task-list--compact">
            {items.map((task) => (
              <div key={task.title} className="ad-task-item ad-task-item--compact">
                <span className="ad-task-item__title">{task.title}</span>
                {task.note ? <span className="ad-task-item__note">{task.note}</span> : null}
              </div>
            ))}
          </div>
          <button type="button" className="ad-cta-btn ad-cta-btn--compact">
            Xử lý ngay
          </button>
        </>
      ) : (
        <EmptyState message="Không có task được tạo từ database." />
      )}
    </AidCard>
  )
}
