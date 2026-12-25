import Hero from '@/components/hero/Hero'
import Header from '@/components/Header'
import Motion from '@/components/Motion'
import Marquee from '@/components/Marquee'
import LeadPopup from '@/components/LeadPopupLazy'
import SmoothScroll from '@/components/SmoothScroll'
import StickyCta from '@/components/StickyCta'
import OrbClient from '@/components/sections/OrbClient'
import { Project, River, Amenities, Developers, Faq, Footer } from '@/components/sections/Static'
import Facade from '@/components/sections/Facade'
import Spaces from '@/components/sections/Spaces'
import Interiors from '@/components/sections/Interiors'
import Location from '@/components/sections/Location'
import Gallery from '@/components/sections/Gallery'
import Enquire from '@/components/sections/Enquire'
import { site } from '@/lib/site'
import { faqs } from '@/lib/content'

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Place', name: site.name, url: site.url, address: { '@type': 'PostalAddress', streetAddress: 'Sabarmati Riverfront', addressLocality: 'Ahmedabad', addressRegion: 'Gujarat', addressCountry: 'IN' } },
    { '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ],
}

export default function Page() {
  return (
    <>
      <a className="skip" href="#project">Skip to the project</a>
      <Header />
      <main>
        <Hero />
        <Marquee />
        <div className="project-orb-wrap">
          <Project />
          <OrbClient />
        </div>
        <River />
        <Facade />
        <Spaces />
        <Interiors />
        <Amenities />
        <Location />
        <Gallery />
        <Developers />
        <Faq />
        <Enquire />
      </main>
      <Footer />
      <StickyCta />
      <SmoothScroll />
      <Motion />
      <LeadPopup />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  )
}
