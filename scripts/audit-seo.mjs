// Checks every page in the sitemap. Local build: npm run build && npm start, then npm run seo:audit
// Live site: npm run seo:audit -- https://www.oppier.in
const base = (process.argv[2] ?? 'http://localhost:4318').replace(/\/$/, '')
const site = 'https://www.oppier.in'
const problems = []
/** Every request has a time limit and two retries, so a hiccup does not count as a broken page. */
async function get(path) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const res = await fetch(base + path, { redirect: 'manual', signal: AbortSignal.timeout(30_000) })
      if (res.status < 500 || attempt === 3) return res
    } catch (e) { if (attempt === 3) throw e }
    await new Promise((resolve) => setTimeout(resolve, attempt * 1000))
  }
}
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()

const visibleText = (html) => text(html.replace(/<script.*?<\/script>/gs, ''))

const urls = [...(await (await get('/sitemap.xml')).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
if (!urls.length) problems.push('sitemap.xml has no pages')
const seen = { title: new Map(), description: new Map() }
const links = new Map()
const linkedFrom = new Map()

await Promise.all(urls.map(async (url) => {
  const path = url.slice(site.length) || '/'
  const bad = (m) => problems.push(`${path}: ${m}`)
  if (!url.startsWith(site)) return bad(`sitemap address is not on ${site}`)
  const res = await get(path)
  if (res.status !== 200) return bad(`answers ${res.status}`)
  const html = await res.text()
  const title = text(html.match(/<title>(.*?)<\/title>/s)?.[1] ?? '')
  const description = text(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '')
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1]
  if (canonical !== url) bad(`canonical is ${canonical}`)
  if (title.length < 25 || title.length > 80) bad(`title has ${title.length} characters`)
  if (description.length < 90 || description.length > 165) bad(`description has ${description.length} characters`)
  for (const [k, v] of Object.entries({ title, description })) {
    if (seen[k].has(v)) bad(`same ${k} as ${seen[k].get(v)}`)
    seen[k].set(v, path)
  }
  const h1 = [...html.matchAll(/<h1[^>]*>(.*?)<\/h1>/gs)]
  if (h1.length !== 1) bad(`${h1.length} main headings`)
  if (visibleText(html).split(' ').length < 150) bad('has almost no text')
  if (/<meta name="robots"[^>]*noindex/.test(html)) bad('is set to noindex')
  if (!/property="og:url"/.test(html)) bad('og:url is missing')
  for (const [img] of html.matchAll(/<img [^>]*>/g)) if (!/\salt=/.test(img)) bad(`image without alt: ${img.slice(0, 80)}`)
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
  if (!schemas.length) bad('no structured data')
  const visible = visibleText(html)
  for (const [, json] of schemas) {
    try {
      for (const node of JSON.parse(json)['@graph'] ?? []) if (node['@type'] === 'FAQPage') {
        for (const q of node.mainEntity) if (!visible.includes(text(q.name)) || !visible.includes(text(q.acceptedAnswer.text))) bad(`question only in structured data: ${q.name}`)
      }
    } catch { bad('structured data is not valid JSON') }
  }
  for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) if (!href.startsWith('/_next')) {
    links.set(href, path)
    if (href !== path) linkedFrom.set(href, path)
  }
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) if (!html.includes(`id="${id}"`)) bad(`link to missing section #${id}`)
}))

for (const url of urls) { const p = url.slice(site.length) || '/'; if (!linkedFrom.has(p)) problems.push(`${p}: no other page links here`) }
await Promise.all([...links].map(async ([href, from]) => { const r = await get(href); if (r.status >= 400) problems.push(`${from}: broken link ${href} (${r.status})`) }))
const robots = await (await get('/robots.txt')).text()
if (!robots.includes(`${site}/sitemap.xml`) || /Disallow: \/\s*$/m.test(robots)) problems.push('robots.txt is wrong')
const llms = await (await get('/llms.txt')).text()
for (const url of urls) if (!llms.includes(`(${url})`)) problems.push(`llms.txt does not list ${url}`)
if ((await get('/this-page-does-not-exist')).status !== 404) problems.push('a missing page does not answer 404')

if (problems.length) { console.error(problems.sort().join('\n')); console.error(`\n${problems.length} problems on ${urls.length} pages`); process.exit(1) }
console.log(`${urls.length} pages and ${links.size} internal links checked, no problems`)
