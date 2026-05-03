import PropTypes from 'prop-types'

export default function VolunteerScheduleHead({ onExportCsv, onPrint, onOpenReminder }) {
  return (
    <section className="vsc-head">
      <div>
        <h1>Lịch phân công</h1>
      </div>
      <div className="vsc-tools">
        <button type="button" className="vsc-btn vsc-btn-light" onClick={onExportCsv}>
          <i className="fa-solid fa-file-export" /> Xuất CSV
        </button>
        <button type="button" className="vsc-btn vsc-btn-light" onClick={onPrint}>
          <i className="fa-solid fa-print" /> In lịch
        </button>
        <button type="button" className="vsc-btn vsc-btn-primary" onClick={onOpenReminder}>
          <i className="fa-solid fa-plus" /> Thêm nhắc hẹn
        </button>
      </div>
    </section>
  )
}

VolunteerScheduleHead.propTypes = {
  onExportCsv: PropTypes.func.isRequired,
  onPrint: PropTypes.func.isRequired,
  onOpenReminder: PropTypes.func.isRequired,
}
