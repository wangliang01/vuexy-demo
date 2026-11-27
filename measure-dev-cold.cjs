const { chromium } = require('C:/Users/Administrator/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core')

;(async () => {
  const label = process.argv[2] || 'baseline'
  const url = process.argv[3] || 'http://127.0.0.1:5173/'
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  await page.addInitScript(() => {
    window.__devMetrics = { fcp: null, lcp: null, lcpEl: '', longTaskMs: 0, lastLongTaskEnd: 0 }
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__devMetrics.fcp = e.startTime }).observe({ type: 'paint', buffered: true })
    new PerformanceObserver(l => { for (const e of l.getEntries()) { window.__devMetrics.lcp = e.startTime; window.__devMetrics.lcpEl = e.element?.id ? `#${e.element.id}` : (e.element?.tagName || '') } }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver(l => { for (const e of l.getEntries()) { window.__devMetrics.longTaskMs += e.duration; window.__devMetrics.lastLongTaskEnd = e.startTime + e.duration } }).observe({ type: 'longtask', buffered: true })
  })
  const errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => errors.push(String(e)))
  const t0 = Date.now()
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 })
  await page.waitForSelector('#app .v-application', { timeout: 120000 })
  await page.waitForTimeout(3000)
  const r = await page.evaluate(() => ({
    fcp: Math.round(window.__devMetrics.fcp || 0),
    lcp: Math.round(window.__devMetrics.lcp || 0),
    lcpEl: window.__devMetrics.lcpEl,
    dcl: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),
    load: Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),
    mounted: Math.round(performance.now()),
    tbt: Math.round(window.__devMetrics.longTaskMs),
    rewindTitle: !!document.querySelector('#rewind-title'),
  }))
  r.label = label
  r.wall = Date.now() - t0
  r.errors = errors.slice(0, 3)
  console.log(JSON.stringify(r))
  await browser.close()
})()
