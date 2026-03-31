import AidCard from '../shared/AidCard'
import EmptyState from '../widgets/EmptyState'

export default function TodayTasksSection({ items = [] }) {
  return (
    <AidCard title="Việc cần xử lý hôm nay" className="ad-col-6">
      {items.length ? (
        <>
          <div className="ad-task-list">
            {items.map((task) => (
              <div key={task.title} className="ad-task-item">
                {task.title} <span>{task.note}</span>
              </div>
            ))}
          </div>
          <button type="button" className="ad-cta-btn">Xử lý ngay</button>
        </>
      ) : (
        <EmptyState message="Không có task được tạo từ database." />
      )}
    </AidCard>
  )
}

