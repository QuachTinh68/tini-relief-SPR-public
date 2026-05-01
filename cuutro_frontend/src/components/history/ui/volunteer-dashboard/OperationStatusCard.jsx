import PropTypes from 'prop-types'

export default function OperationStatusCard({ operationStatus }) {
  const s = operationStatus || {}
  return (
    <article className="vdb-card">
      <div className="vdb-card-head"><h3>Trạng thái tác nghiệp</h3></div>
      <div className="vdb-op-grid">
        <div><strong>Khu vực</strong><small>{s.region}</small></div>
        <div><strong>Sẵn sàng</strong><small>{s.readiness}</small></div>
        <div><strong>Checklist</strong><small>{s.checklist}</small></div>
        <div><strong>Liên hệ khẩn</strong><small>{s.emergencyContact}</small></div>
      </div>
    </article>
  )
}

OperationStatusCard.propTypes = { operationStatus: PropTypes.object }

