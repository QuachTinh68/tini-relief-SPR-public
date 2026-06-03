import PropTypes from 'prop-types'

import logo from '../../../../assets/images/logos/logo.png'
import { ECOSYSTEM_ITEMS } from '../../data/aboutContent'
import AboutEyebrow from '../ui/AboutEyebrow'
import AboutReveal from '../ui/AboutReveal'
import AboutSectionTitle from '../ui/AboutSectionTitle'

function buildRoleMap(ecosystemRoles) {
  if (!Array.isArray(ecosystemRoles)) return {}
  return ecosystemRoles.reduce((acc, role) => {
    acc[role.code] = role
    return acc
  }, {})
}

export default function AboutEcosystemSection({ ecosystemRoles }) {
  const roleMap = buildRoleMap(ecosystemRoles)

  return (
    <section className="ecosystem" id="ecosystem">
      <div className="container ecosystem-grid">
        <AboutReveal className="ecosystem-copy">
          <AboutEyebrow>Hệ sinh thái phối hợp</AboutEyebrow>
          <AboutSectionTitle>Bốn nhóm tham gia, một luồng dữ liệu thống nhất.</AboutSectionTitle>
          <p className="section-lead">
            TiNi Relief không thay thế con người trong hoạt động cứu trợ. Nền tảng đóng vai trò kết
            nối thông tin để mỗi bên phối hợp hiệu quả hơn.
          </p>
          <div className="ecosystem-list">
            {ECOSYSTEM_ITEMS.map((item) => (
              <div key={item.title} className="eco-item">
                <i className={item.icon} aria-hidden="true" />
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                </div>
              </div>
            ))}
          </div>
        </AboutReveal>

        <AboutReveal className="eco-visual">
          <div className="eco-image" aria-hidden="true" />
          <div className="eco-orbit" aria-hidden="true" />
          <div className="eco-center">
            <div>
              <img src={logo} alt="TiNi Relief" />
              <b>TiNi Relief</b>
            </div>
          </div>
          {ECOSYSTEM_ITEMS.map((item) => {
            const role = roleMap[item.roleCode]
            return (
              <div key={item.roleCode} className={`role ${item.roleClass}`}>
                <i className={item.icon} aria-hidden="true" />
                <b>{item.title}</b>
                <span>{role?.shortLabel || item.title}</span>
              </div>
            )
          })}
        </AboutReveal>
      </div>
    </section>
  )
}

AboutEcosystemSection.propTypes = {
  ecosystemRoles: PropTypes.arrayOf(PropTypes.shape({
    code: PropTypes.string,
    shortLabel: PropTypes.string,
  })),
}

AboutEcosystemSection.defaultProps = {
  ecosystemRoles: [],
}
