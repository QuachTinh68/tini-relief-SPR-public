import PropTypes from 'prop-types'

export default function VolunteerScheduleToastStack({ items }) {
  return (
    <div className="vsc-toastbox">
      {items.map((t) => (
        <div key={t.id} className="vsc-toast">
          <b>{t.title}</b>
          <p>{t.message}</p>
        </div>
      ))}
    </div>
  )
}

VolunteerScheduleToastStack.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      message: PropTypes.string.isRequired,
    }),
  ).isRequired,
}
