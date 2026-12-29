import Link from 'next/link'
import Breadcrumb from '@/components/Breadcrumb'
import ContactForm from '@/components/ContactForm'
import InnerHeader from '@/components/InnerHeader'
import JsonLd from '@/components/JsonLd'
import { Footer } from '@/components/sections/Static'
import { pageMeta, pageSchema } from '@/lib/metadata'

const meta = { name: 'Contact', slug: 'contact', description: 'Contact The Opportunity Pier sales team for prices, floor plans, availability and a site visit on the Sabarmati Riverfront, Ahmedabad.' }
export const metadata = pageMeta({ ...meta, title: 'Contact and Site Visits' })

export default function ContactPage() {
  return (
    <>
      <InnerHeader />
      <main className="inner-page">
        <JsonLd graph={pageSchema(meta)} />

        <section className="ip-hero">
          <div className="wrap">
            <Breadcrumb crumbs={[{ label: 'Contact & Enquiry' }]} />
            <h1 className="ip-h1">Contact The Opportunity Pier</h1>
            <p className="ip-lead">Fill in the form below and our sales team will respond within one business day with floor plans, current availability and site-visit scheduling for The Opportunity Pier.</p>
          </div>
        </section>

        <section className="ip-section wrap">
          <div className="contact-grid">
            <div className="contact-left">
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
                  <li><Link href="/offices">Office spaces</Link></li>
                  <li><Link href="/retail">Retail & dining spaces</Link></li>
                  <li><Link href="/location">Location & directions</Link></li>
                  <li><Link href="/about">About the project</Link></li>
                </ul>
                <div className="contact-info-divider" />
                <p className="contact-note">We respond to all enquiries within one business day. Floor plans, availability and pricing are shared only with verified registered enquirers.</p>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
