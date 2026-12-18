// Renders the poster/fallback stills from the running site: node scripts/stills.mjs http://localhost:4318 outDir
import { chromium } from '@playwright/test'
const [, , base, out] = process.argv
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
for (const [name, w, h, clip] of [['wide', 2272, 1000, 1000], ['mid', 1672, 1672, 1672], ['tall', 1480, 3129, 2510]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.goto(base); await p.waitForSelector('.hero-canvas[data-ready]'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(3000)
  await p.addStyleTag({ content: '.header,.hero-shade,.hero-copy,.day,.day-now,.hero-stage::before{display:none!important}html{scrollbar-width:none}' })
  for (let k = 0; k < 7; k++) {
    await p.evaluate((v) => { const e = document.querySelector('.hero'); scrollTo({ top: (v / 6) * 0.94 * (e.offsetHeight - innerHeight), behavior: 'instant' }) }, k)
    await p.waitForTimeout(3000)
    await p.screenshot({ path: `${out}/${name}${k + 1}.png`, clip: { x: 0, y: 0, width: w, height: clip } })
  }
  await p.close()
}
await b.close()
