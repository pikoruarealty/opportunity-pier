import Link from 'next/link'
import Breadcrumb from '@/components/Breadcrumb'
import ContactForm from '@/components/ContactForm'
import InnerHeader from '@/components/InnerHeader'
import JsonLd from '@/components/JsonLd'
import PageFaq from '@/components/PageFaq'
import { Footer } from '@/components/sections/Static'
import { pageMeta, pageSchema, type Faqs } from '@/lib/metadata'

const meta = { name: 'Contact', slug: 'contact', description: 'Contact The Opportunity Pier sales team for prices, floor plans, availability and a site visit on the Sabarmati Riverfront, Ahmedabad.' }
export const metadata = pageMeta({ ...meta, title: 'Contact and Site Visits' })

const faqs: Faqs = [
  ['What happens after I send the form?', 'You get a one-time code by SMS, or by email if your number is from outside India. Enter it to send the enquiry. The sales team then contacts you within one business day.'],
  ['What should I write in the message?', 'The size you need or the number of people, the kind of space, and whether you want to buy or lease. If you want to see the site, add the days that suit you.'],
  ['Can I visit the site?', 'Yes. Ask for a visit in the message. The sales team arranges a time and shares the exact directions.'],
  ['Can I see sizes and floor plans before I enquire?', 'Yes. The sizes by floor and two indicative floor plans are on the page “Price and floor plans”. The current price and availability are shared on enquiry.'],
]

export default function ContactPage() {
  return (
    <>
      <InnerHeader />
      <main className="inner-page">
        <JsonLd graph={pageSchema({ ...meta, faqs })} />

        <section className="ip-hero">
          <div className="wrap">
            <Breadcrumb crumbs={[{ label: 'Contact & Enquiry' }]} />
            <h1 className="ip-h1">Contact The Opportunity Pier</h1>
            <p className="ip-lead">Fill in the form below and our sales team will respond within one business day with floor plans, current availability and site-visit scheduling for The Opportunity Pier.</p>
          </div>
        </section>

        <section className="ip-section wrap">
          <div className="contact-grid">
            <div className="contact-left" id="enquiry-form">
              <h2 className="ip-h2">Send an enquiry</h2>
              <ContactForm />
            </div>
            <aside className="contact-right">
              <div className="contact-info-card">
                <h3>The Opportunity Pier</h3>
                <p>Sabarmati Riverfront<br />Ahmedabad, Gujarat, India</p>
                <div className="contact-info-divider" />
                <h4>Quick links</h4>
                <ul>
                  <li><Link href="/price-and-floor-plans">Price and floor plans</Link></li>
                  <li><Link href="/offices">Office spaces</Link></li>
                  <li><Link href="/corporate-offices">Corporate offices</Link></li>
                  <li><Link href="/retail">Retail & dining spaces</Link></li>
                  <li><Link href="/location">Location & directions</Link></li>
                  <li><Link href="/about">About the project</Link></li>
                </ul>
                <div className="contact-info-divider" />
                <p className="contact-note">We respond to all enquiries within one business day. Sizes and indicative floor plans are on this website. Availability and pricing are shared only after you confirm your details with a one-time code.</p>
              </div>
            </aside>
          </div>
        </section>
        <PageFaq title="Before you send an enquiry" faqs={faqs} />
      </main>
      <Footer />
    </>
  )
}
