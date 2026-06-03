import PropTypes from 'prop-types'

import logo from '../../assets/images/logos/logo.png'
import Footer from '../landing/Footer'
import FloatingNavbar from '../shared/FloatingNavbar'

import '../../assets/styles/landing/Page.css'
import '../../assets/styles/layout/publicPageShell.css'

export default function PublicPageShell({
  children,
  className = '',
  mainClassName = 't3-main',
  showFooter = true,
}) {
  const mainClasses = [mainClassName, className].filter(Boolean).join(' ')

  return (
    <div className="cl-page-shell">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />
      <main className={mainClasses}>{children}</main>
      {showFooter ? <Footer /> : null}
    </div>
  )
}

PublicPageShell.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  mainClassName: PropTypes.string,
  showFooter: PropTypes.bool,
}
