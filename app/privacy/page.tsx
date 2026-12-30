import Link from 'next/link'
import Breadcrumb from '@/components/Breadcrumb'
import InnerHeader from '@/components/InnerHeader'
import JsonLd from '@/components/JsonLd'
import { Footer } from '@/components/sections/Static'
import { pageMeta, pageSchema } from '@/lib/metadata'
import { site } from '@/lib/site'

const meta = { name: 'Privacy Notice', slug: 'privacy', description: 'What The Opportunity Pier website collects when you enquire or visit, what it is used for, who handles it for us, and how to see, correct or delete your details.' }
export const metadata = pageMeta({ ...meta, title: 'Privacy Notice' })

/* Describes what the code really does. Change it together with the enquiry form, the services behind it or Analytics. */
const collected = [
  ['Name, mobile number and email', 'To check with a one-time code that the number or email is yours, to thank you by email, and to contact you about your enquiry'],
  ['Company, space, size, budget and message', 'To suggest suitable spaces and answer your question'],
  ['The page you wrote from, your browser type and a scrambled form of your internet address', 'To see which pages help people, and to keep out fake enquiries'],
] as const

export default function PrivacyPage() {
  return (
    <>
      <InnerHeader />
      <main className="inner-page">
        <JsonLd graph={pageSchema(meta)} />
        <section className="ip-hero">
          <div className="wrap">
            <Breadcrumb crumbs={[{ label: meta.name }]} />
            <h1 className="ip-h1">Privacy Notice</h1>
            <p className="ip-lead">We use the details you send us to answer your enquiry about The Opportunity Pier. We do not sell them. Last updated: 30 December 2026.</p>
          </div>
        </section>

        <section className="ip-section"><div className="wrap ip-prose">
          <h2 className="ip-h2">What we collect, and why</h2>
          <div className="ip-table-wrap" tabIndex={0} role="group" aria-label="What we collect, and why">
            <table className="ip-table">
              <thead><tr><th scope="col">Your details</th><th scope="col">What we use them for</th></tr></thead>
              <tbody>{collected.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody>
            </table>
          </div>
        </div></section>

        <section className="ip-section ip-alt"><div className="wrap ip-prose">
          <h2 className="ip-h2">Who handles your details</h2>
          <p>The sales team of The Opportunity Pier receives your enquiry. These companies work in the background: Supabase stores the enquiry, Brevo sends our emails, 2Factor sends the code by SMS to Indian numbers, and Vercel runs this website. Some of them may handle data outside India.</p>
          <h2 className="ip-h2">Visitor statistics</h2>
          <p>We use Google Analytics to count visits, and to see which pages and websites bring people here. It sets cookies, and Google may handle this data outside India. We do not send it your name, number, email or message. You can block or clear cookies in your browser settings.</p>
          <h2 className="ip-h2">What your browser remembers</h2>
          <p>After you send an enquiry, your browser remembers the date, so that the form on the home page does not open again for 30 days. You can clear this in your browser settings.</p>
        </div></section>

        <section className="ip-section"><div className="wrap ip-prose">
          <h2 className="ip-h2">Your choices</h2>
          <p>You can ask us to show, correct or delete the details we hold about you, or to stop contacting you. Write “My data” in the message box of the <Link href="/contact">contact form</Link>, or message us on <a href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>. We may first check that the details are yours.</p>
          <p>If you are not satisfied with our answer, you can complain to the Data Protection Board of India.</p>
          <p>The enquiry form is for adults. If you are under 18, please ask a parent or guardian to contact us.</p>
        </div></section>
      </main>
      <Footer />
    </>
  )
}
