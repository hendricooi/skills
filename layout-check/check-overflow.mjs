// Finds elements clipped by an ancestor with overflow other than 'visible'.
// Run from the project root:
//   node ~/.claude/skills/layout-check/check-overflow.mjs
// Playwright is resolved from the current project's node_modules.
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const projectRequire = createRequire(join(process.cwd(), 'package.json'))
let chromium
try {
  ;({ chromium } = projectRequire('playwright'))
} catch {
  console.error(`Playwright not found in ${process.cwd()}.`)
  console.error('Run this from the project root, or install it: npm i -D playwright && npx playwright install chromium')
  process.exit(3)
}

const env = process.env
const URL = env.LAYOUT_URL || env.WMS_URL || 'http://localhost:5173'
const VIEWPORTS = (env.LAYOUT_VIEWPORTS || env.WMS_VIEWPORTS || '1920x1080,1600x900,1366x768')
  .split(',')
  .map((v) => v.trim().split('x').map(Number))
  .filter(([w, h]) => w && h)
const TOLERANCE = 2 // px

mkdirSync('screenshots', { recursive: true })

const browser = await chromium.launch()
let total = 0

for (const [width, height] of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width, height } })
  try {
    await page.goto(URL, { waitUntil: 'networkidle', timeout: 30000 })
  } catch (err) {
    console.error(`Could not load ${URL}: ${err.message}`)
    console.error('Is the dev server running? (npm run dev)')
    await browser.close()
    process.exit(2)
  }
  await page.waitForTimeout(800) // let animations and data settle

  const issues = await page.evaluate((tol) => {
    const path = (el) => {
      const parts = []
      while (el && el !== document.body && parts.length < 4) {
        let s = el.tagName.toLowerCase()
        if (el.id) s += `#${el.id}`
        else if (el.classList.length) s += '.' + [...el.classList].slice(0, 2).join('.')
        parts.unshift(s)
        el = el.parentElement
      }
      return parts.join(' > ')
    }
    const clips = (el) => {
      const cs = getComputedStyle(el)
      return cs.overflowX !== 'visible' || cs.overflowY !== 'visible'
    }
    const visible = (el) => {
      const cs = getComputedStyle(el)
      const r = el.getBoundingClientRect()
      return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0
    }

    const found = []
    const seen = new Set()
    for (const el of document.body.querySelectorAll('*')) {
      if (!visible(el) || !el.textContent.trim()) continue
      const r = el.getBoundingClientRect()
      let anc = el.parentElement
      while (anc && anc !== document.body) {
        if (clips(anc) && getComputedStyle(anc).overflowY !== 'auto' && getComputedStyle(anc).overflowY !== 'scroll') {
          const a = anc.getBoundingClientRect()
          const over = {
            bottom: Math.round(r.bottom - a.bottom),
            right: Math.round(r.right - a.right),
            top: Math.round(a.top - r.top),
            left: Math.round(a.left - r.left),
          }
          const worst = Object.entries(over).filter(([, v]) => v > tol)
          if (worst.length) {
            const key = path(anc) + '|' + path(el)
            // report only the outermost clipped child per container
            if (!seen.has(key) && !el.parentElement?.closest('[data-clip-reported]')) {
              seen.add(key)
              el.setAttribute('data-clip-reported', '')
              found.push({
                element: path(el),
                text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40),
                container: path(anc),
                overflow: Object.fromEntries(worst),
              })
            }
          }
          break
        }
        anc = anc.parentElement
      }
    }
    return found
  }, TOLERANCE)

  const shot = `screenshots/layout-${width}x${height}.png`
  await page.screenshot({ path: shot })

  console.log(`\n=== ${width}x${height} — ${issues.length} clipped element(s) — ${shot}`)
  for (const i of issues.slice(0, 25)) {
    const o = Object.entries(i.overflow).map(([k, v]) => `${k} +${v}px`).join(', ')
    console.log(`- "${i.text}"\n    element:   ${i.element}\n    clipped by: ${i.container}\n    overflow:  ${o}`)
  }
  if (issues.length > 25) console.log(`  ...and ${issues.length - 25} more`)
  total += issues.length
  await page.close()
}

await browser.close()
console.log(total ? `\nFAIL: ${total} clipped element(s) found.` : '\nPASS: nothing clipped.')
process.exit(total ? 1 : 0)
