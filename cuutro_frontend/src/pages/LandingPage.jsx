import { useEffect } from 'react'
import AOS from 'aos'
import 'aos/dist/aos.css'

import logo from '../assets/images/logos/logo.png'

import FloatingNavbar from '../components/shared/FloatingNavbar'
import HeroSection from '../components/landing/HeroSection'
import HowWeHelpSection from '../components/landing/HowWeHelpSection'
import OpportunitySection from '../components/landing/OpportunitySection'
import ProgramsSection from '../components/landing/ProgramsSection'
import CampaignsSection from '../components/landing/CampaignsSection'
import NewsSection from '../components/landing/NewsSection'
import CtaBanner from '../components/landing/CtaBanner'
import Footer from '../components/landing/Footer'

import '../assets/styles/landing/Page.css'

function LandingPage() {
  useEffect(() => {
    AOS.init({
      duration: 800,
      easing: 'ease-out',
      once: true,
      offset: 100,
    })
  }, [])

  return (
    <div className="t3-page">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />

      <main className="t3-main">
        <HeroSection />
        <HowWeHelpSection />
        <OpportunitySection />
        <ProgramsSection />
        <CampaignsSection />
        <NewsSection />
        <CtaBanner />
      </main>

      <Footer />
    </div>
  )
}

export default LandingPage

