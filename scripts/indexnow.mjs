// Tells Bing and other IndexNow search engines (not Google) that the live pages changed. Run after a deploy: npm run indexnow
import { readdirSync } from 'node:fs'

const host = 'www.oppier.in'
const key = readdirSync('public').find((f) => /^[0-9a-f]{32}\.txt$/.test(f)).slice(0, -4)
const live = await fetch(`https://${host}/${key}.txt`)
if (!live.ok || (await live.text()).trim() !== key) throw new Error('The key file is not live yet. Deploy first.')
const xml = await (await fetch(`https://${host}/sitemap.xml`)).text()
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
if (!urlList.length) throw new Error('No pages found in the live sitemap.')
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
})
console.log(`${urlList.length} pages sent, IndexNow answered ${res.status}`)
if (!res.ok) process.exit(1)
