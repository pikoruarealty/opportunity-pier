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
import JsonLd from '@/components/JsonLd'
import { faqs } from '@/lib/content'
import { faqSchema, pageMeta, projectSchema } from '@/lib/metadata'

// Not in the layout: there, a page without its own metadata would claim to be the home page.
export const metadata = pageMeta({
  title: 'The Opportunity Pier, Ahmedabad | Riverfront Offices & Retail',
  description: 'The Opportunity Pier (Oppier) is a commercial tower on the Sabarmati Riverfront, Ahmedabad. Offices from 1,500 sq ft, corporate floors, retail and terrace dining.',
  slug: '',
  absolute: true,
})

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
      <JsonLd graph={[...projectSchema(), faqSchema(faqs)]} />
    </>
  )
}
