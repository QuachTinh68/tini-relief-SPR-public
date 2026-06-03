import fs from 'fs'

const html = fs.readFileSync('src/pages/testpage/TiNi_Relief_Ve_Chung_Toi.html', 'utf8')
const cssMatch = html.match(/<style>([\s\S]*?)<\/style>/)
if (!cssMatch) throw new Error('Style block not found in HTML template')
const css = cssMatch[1]
const lines = css.split('\n')
let skip = false
const output = []

function prefixRule(line) {
  const match = line.match(/^(\s*)([^{]+)\{(.*)$/)
  if (!match) return line

  const [, indent, selectorPart, rest] = match
  const trimmed = selectorPart.trim()
  if (trimmed.startsWith('@')) return line

  const prefixed = trimmed.startsWith(':root')
    ? '.ab-page'
    : trimmed
        .split(',')
        .map((part) => {
          const sel = part.trim()
          if (!sel || sel.startsWith('.ab-page')) return sel
          return `.ab-page ${sel}`
        })
        .join(', ')

  return `${indent}${prefixed}{${rest}`
}

for (const line of lines) {
  if (line.includes('/* NAV */')) {
    skip = true
    continue
  }
  if (line.includes('/* HERO */')) {
    skip = false
  }
  if (line.includes('/* FOOTER */')) {
    skip = true
    continue
  }
  if (line.includes('/* UTILITIES */')) {
    skip = false
  }
  if (skip) continue

  if (line.trim().startsWith('*{') || line.trim() === 'a{text-decoration:none;color:inherit}') continue
  if (line.includes('html{') || line.includes('body{')) continue
  if (line.match(/\.nav-|\.brand|\.hamburger|footer|\.footer-|\.socials/)) continue

  output.push(prefixRule(line))
}

output.push(
  '',
  '.ab-page {',
  '  font-family: var(--body);',
  '  background: var(--bg);',
  '  color: var(--navy);',
  '  line-height: 1.65;',
  '  overflow-x: hidden;',
  '}',
  '.ab-page .eyebrow--plain::before { display: none; }',
  '.ab-page .ab-platform-stats {',
  '  margin-top: 14px;',
  '  font-size: 13px;',
  '  color: rgba(255, 255, 255, 0.58);',
  '}',
  '.ab-page .ab-status--error {',
  '  margin-top: 12px;',
  '  color: #fca5a5;',
  '  font-size: 13px;',
  '}',
)

const all = output.join('\n')
const splitIndexA = all.indexOf('/* DIFFERENCE */')
const splitIndexB = all.indexOf('/* READINESS */')
if (splitIndexA < 0 || splitIndexB < 0) throw new Error('Split markers not found')

fs.writeFileSync('src/features/about/styles/aboutPage.base.css', all.slice(0, splitIndexA))
fs.writeFileSync('src/features/about/styles/aboutPage.sections.css', all.slice(splitIndexA, splitIndexB))
fs.writeFileSync('src/features/about/styles/aboutPage.responsive.css', all.slice(splitIndexB))
console.log('generated', all.split('\n').length, 'lines')
