import PropTypes from 'prop-types'

export default function RequestDetailHeader({ onBack, onEdit, onCreate, editDisabled = false }) {
  return (
    <section className="rd-hero">
      <div className="rd-hero-top">
        <div>
          <h1>Chi tiết yêu cầu cứu trợ</h1>
        </div>
        <div className="rd-inline">
          <button className="rd-btn rd-btn-light" id="backBtn" type="button" onClick={onBack}>
            <i className="fa-solid fa-arrow-left" /> Quay lại lịch sử
          </button>
          <button
            className="rd-btn rd-btn-light"
            id="editRequestBtn"
            type="button"
            onClick={onEdit}
            disabled={editDisabled}
          >
            <i className="fa-solid fa-pen-to-square" /> Chỉnh sửa
          </button>
          <button className="rd-btn rd-btn-primary" id="createRequestBtn" type="button" onClick={onCreate}>
            <i className="fa-solid fa-plus" /> Tạo yêu cầu mới
          </button>
        </div>
      </div>
    </section>
  )
}

RequestDetailHeader.propTypes = {
  onBack: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onCreate: PropTypes.func.isRequired,
  editDisabled: PropTypes.bool,
}

