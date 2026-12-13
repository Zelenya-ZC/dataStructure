import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = 'docs/.vitepress/dist'
const base = process.env.PAGES_BASE || '/'
const host = 'https://notes.invalid'
const pages = readdirSync(dir).filter(p => p.endsWith('.html'))
const missing = new Set()
const checked = new Set()
for (const required of ['index.html', 'interfaces.html', 'practice.html']) {
  if (!pages.includes(required)) missing.add(required)
}
for (const page of pages) {
  const html = readFileSync(join(dir, page), 'utf8')
  for (const [, ref] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = new URL(ref, host + base + page)
    if (url.origin !== host) continue
    const path = decodeURIComponent(url.pathname)
    checked.add(path)
    if (!path.startsWith(base) || !existsSync(join(dir, path.slice(base.length)))) {
      missing.add(page + ' -> ' + ref)
    }
  }
}
if (missing.size) throw new Error([...missing].join('\n'))
console.log(pages.length + ' pages, ' + checked.size + ' local paths checked')
