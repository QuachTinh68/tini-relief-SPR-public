import PublicPageShell from '../../../components/layout/PublicPageShell'
import useAboutPage from '../hooks/useAboutPage'
import useRevealOnScroll from '../hooks/useRevealOnScroll'
import useScrollTopButton from '../hooks/useScrollTopButton'
import AboutCtaSection from '../components/sections/AboutCtaSection'
import AboutDifferenceSection from '../components/sections/AboutDifferenceSection'
import AboutEcosystemSection from '../components/sections/AboutEcosystemSection'
import AboutFoundationSection from '../components/sections/AboutFoundationSection'
import AboutHeroSection from '../components/sections/AboutHeroSection'
import AboutReadinessSection from '../components/sections/AboutReadinessSection'
import AboutWorkflowSection from '../components/sections/AboutWorkflowSection'
import AboutScrollTopButton from '../components/ui/AboutScrollTopButton'

import '../styles/aboutPage.base.css'
import '../styles/aboutPage.sections.css'
import '../styles/aboutPage.responsive.css'

export default function AboutPageContainer() {
  const { overview, loading } = useAboutPage()
  const { visible, scrollToTop } = useScrollTopButton()

  useRevealOnScroll()

  return (
    <PublicPageShell className="ab-page" mainClassName="t3-main ab-main">
      <div id="top">
        <AboutHeroSection />
        <AboutFoundationSection />
        <AboutDifferenceSection />
        <AboutWorkflowSection />
        <AboutEcosystemSection ecosystemRoles={overview?.ecosystemRoles} />
        <AboutReadinessSection
          metrics={overview?.metrics}
          platformStats={overview?.platformStats}
          loading={loading}
        />
        <AboutCtaSection />
      </div>

      <AboutScrollTopButton visible={visible} onClick={scrollToTop} />
    </PublicPageShell>
  )
}
