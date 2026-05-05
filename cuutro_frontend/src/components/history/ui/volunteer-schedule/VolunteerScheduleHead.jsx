import PropTypes from 'prop-types'

export default function VolunteerScheduleHead({ onOpenReminder }) {
  return (
    <section className="vsc-head">
      <div>
        <h1>Lịch phân công</h1>
      </div>
      <div className="vsc-tools">
        <button type="button" className="vsc-btn vsc-btn-primary" onClick={onOpenReminder}>
          <i className="fa-solid fa-plus" /> Thêm nhắc hẹn
        </button>
      </div>
    </section>
  )
}

VolunteerScheduleHead.propTypes = {
  onOpenReminder: PropTypes.func.isRequired,
}
