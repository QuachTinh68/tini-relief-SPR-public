import { useEffect, useState } from 'react'
import AOS from 'aos'
import 'aos/dist/aos.css'

import logo from '../assets/images/logos/logo_KL_tn.png'

import FloatingNavbar from '../components/shared/FloatingNavbar'
import HeroSection from '../components/landing/HeroSection'
import HowWeHelpSection from '../components/landing/HowWeHelpSection'
import OpportunitySection from '../components/landing/OpportunitySection'
import ProgramsSection from '../components/landing/ProgramsSection'
import CampaignsSection from '../components/landing/CampaignsSection'
import DonateBannerSection from '../components/landing/DonateBannerSection'
import NewsSection from '../components/landing/NewsSection'
import CtaBanner from '../components/landing/CtaBanner'
import Footer from '../components/landing/Footer'

import '../assets/styles/landing/Page.css'

function LandingPage() {
  const [donationAmount, setDonationAmount] = useState('₫500,000')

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
        <DonateBannerSection amount={donationAmount} onAmountChange={setDonationAmount} />
        <NewsSection />
        <CtaBanner />
      </main>

      <Footer />
    </div>
  )
}

export default LandingPage

