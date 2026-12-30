import Pic from '@/components/Pic'
import { amenities, faqs } from '@/lib/content'
import BackToTop from '@/components/BackToTop'
import { site } from '@/lib/site'

export function Project() {
  return (
    <section id="project" className="project wrap">
      <p className="eyebrow">The project</p>
      <h2 data-lines className="statement">Offices, high-street retail and terrace dining, gathered in a single tower on the Sabarmati Riverfront.</h2>
      <div className="project-body">
        <p data-reveal>The Opportunity Pier is a Grade A commercial development for businesses that need room: individual <a href="/offices">offices</a>, <a href="/corporate-offices">corporate floors</a> that stay on one level, <a href="/retail">shops along the street</a> and <a href="/restaurant-space">restaurants at the top</a>. See the <a href="/price-and-floor-plans">sizes, floor plans and price enquiry</a>.</p>
        <dl className="measure">
          <div><dt>Saleable area</dt><dd><span data-counter="11.75" data-suffix=" lakh sq ft">11.75 lakh sq ft</span></dd></div>
          <div><dt>Floor plate, saleable</dt><dd>About <span data-counter="90000" data-int="true" data-suffix=" sq ft">90,000 sq ft</span></dd></div>
          <div><dt>Height</dt><dd><span data-counter="66.13" data-suffix=" m">66.13 m</span>, ground plus 17 floors</dd></div>
          <div><dt>Below ground</dt><dd>Four basements</dd></div>
        </dl>
      </div>
    </section>
  )
}

export function River() {
  return (
    <section id="river" className="river" aria-labelledby="river-h">
      <figure data-open className="river-img">
        <Pic name="boardroom" w={1672} h={941} alt="Concept boardroom with floor-to-ceiling glazing looking across a wide river to the city" />
        <figcaption>Concept interior. View shown for illustration.</figcaption>
      </figure>
      <div className="wrap river-copy">
        <div><p className="eyebrow">The riverfront</p><h2 id="river-h" data-lines>The river is on every floor.</h2></div>
        <div>
          <p data-reveal>The building stands directly on the waterfront, and every level overlooks the Sabarmati, up to the restaurants on the 17th floor.</p>
          <p data-reveal>Around it, the riverfront runs for 11.25 km through the city, with landscaped open spaces, sports infrastructure and event venues that draw visitors through the year.</p>
        </div>
      </div>
    </section>
  )
}

export function Amenities() {
  return (
    <section id="amenities" className="amenities light">
      <div className="wrap">
        <p className="eyebrow">Amenities</p>
        <h2 data-lines>Built to run a full working day.</h2>
        <div className="spec">
          {amenities.map((g) => (
            <section key={g.title} data-reveal>
              <h3>{g.title}</h3>
              <dl>{g.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            </section>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Developers() {
  return (
    <section id="developers" className="developers light">
      <div className="wrap">
        <p className="eyebrow">Developers</p>
        <h2 data-lines>Two developers, one address.</h2>
        <div className="dev-pair">
          <article data-reveal>
            <span className="dev-no" aria-hidden="true">01</span>
            <h3>Suncity Projects</h3>
            <p>More than 30 years of townships, luxury residences, shopping malls and office complexes. The portfolio covers 54+ projects in 17 cities, with over 30 million sq ft delivered.</p>
            <p className="dev-work"><strong>Commercial work</strong> Horizon Tower, Jaipur. Suncity Business Tower, Gurugram. CrossRiver Mall and Vasant Square Mall, Delhi.</p>
          </article>
          <article data-reveal>
            <span className="dev-no" aria-hidden="true">02</span>
            <h3>E-City Ventures</h3>
            <p>Established in 1999 and based in Mumbai, E-City developed the Fun Republic malls and has built relationships with 400+ retail, food and lifestyle operators.</p>
            <p className="dev-work"><strong>Selected work</strong> Fun Republic in Mumbai, Lucknow and Coimbatore. The Bungalows, Ahmedabad.</p>
          </article>
        </div>
        <dl className="team">
          <div data-reveal><dt>Architect</dt><dd>Blocher Partners</dd></div>
          <div data-reveal><dt>Structure</dt><dd>Ducon Consultants</dd></div>
          <div data-reveal><dt>MEPF</dt><dd>Aashir Engineering</dd></div>
        </dl>
      </div>
    </section>
  )
}

export function Faq() {
  return (
    <section id="faq" className="faq light">
      <div className="wrap faq-grid">
        <div className="faq-aside">
          <p className="eyebrow">Questions</p>
          <h2 data-lines>Before you visit.</h2>
          <p className="faq-note" data-reveal>Something not covered here? Tell us what you are looking for and we will come back with the details.</p>
          <a className="faq-link" href="#enquire" data-reveal>Ask the team <span aria-hidden="true">→</span></a>
        </div>
        <div className="faq-list">{faqs.map(([q, a]) => <details key={q} name="faq" data-faq><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div>
    </section>
  )
}

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-cta">
          <p className="eyebrow">The Opportunity Pier</p>
          <h2 data-footer-line>Your address<br />on the river.</h2>
          <div className="footer-cta-actions">
            <a className="btn solid" href="/#enquire" data-magnetic>Arrange a visit</a>
            <a className="btn line" href={site.instagram} target="_blank" rel="noopener noreferrer" data-magnetic>Follow on Instagram</a>
          </div>
        </div>

        <div className="footer-grid">
          <div className="footer-brand" data-footer-col>
            <img src="/brand/logo-horizontal-gold.svg" width={940} height={176} alt="The Opportunity Pier" loading="lazy" decoding="async" />
            <p>Sabarmati Riverfront<br />Ahmedabad, Gujarat</p>
            <p className="footer-dev">Developed by E-City Ventures and Suncity Projects Pvt. Ltd.</p>
          </div>
          <nav aria-label="Explore" data-footer-col>
            <h3>Explore</h3>
            <a href="/#project">The project</a>
            <a href="/#river">Riverfront</a>
            <a href="/#architecture">Architecture</a>
            <a href="/#gallery">Gallery</a>
            <a href="/#developers">Developers</a>
          </nav>
          <nav aria-label="Spaces" data-footer-col>
            <h3>Spaces</h3>
            <a href="/offices">Offices</a>
            <a href="/corporate-offices">Corporate offices</a>
            <a href="/retail">Retail</a>
            <a href="/restaurant-space">Restaurant space</a>
            <a href="/price-and-floor-plans">Price and floor plans</a>
          </nav>
          <div className="footer-contact" data-footer-col>
            <h3>Connect</h3>
            <a href="/#enquire">Enquire now</a>
            <a href="/about">About</a>
            <a href="/location">Location</a>
            <a href="/contact">Contact</a>
            <a href="/#faq">Questions</a>
            <a href="/guides/saleable-area-vs-carpet-area">Saleable or carpet area?</a>
            <a href="/guides/leasehold-vs-freehold-office">Leasehold or freehold?</a>
            <a href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
            {site.phone && <a href={`tel:${site.phone}`}>{site.phone}</a>}
            {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
          </div>
        </div>
      </div>

      <div className="footer-mark" aria-hidden="true"><span data-footer-mark>Opportunity Pier</span></div>

      <div className="wrap">
        <div className="footer-bar">
          <p>&copy; {year} The Opportunity Pier. All rights reserved. <a href="/privacy">Privacy notice</a></p>
          <BackToTop />
        </div>
        <p className="legal">
          {site.rera && <>RERA registration: {site.rera}. </>}
          Images are architectural representations and concept interiors, not photographs of completed premises. Views, planting, furniture and signage are illustrative. Areas are saleable area unless stated, and all details are indicative and subject to change and to the final approved documents.
        </p>
      </div>
    </footer>
  )
}
