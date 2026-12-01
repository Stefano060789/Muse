const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const css = fs.readFileSync(path.join(root, 'src', 'styles', 'globals.css'), 'utf8')
const background = css.match(/\.muse-world::after\s*\{([^}]+)\}/s)?.[1] || ''
assert.match(background, /position:\s*fixed/, 'The landscape stays behind every route while scrolling')
assert.match(background, /background-size:\s*cover/, 'The landscape fills the viewport')
assert.match(background, /url\(['"]\/illustrations\/v0-renaissance-landscape\.webp['"]\)/, 'The shared Renaissance painting is the full-page backdrop')
const homeCopyRules = [...css.matchAll(/\.muse-home-hero__copy\s*\{([^}]+)\}/gs)].map(match => match[1])
const homeCopy = homeCopyRules.find(rule => rule.includes('background: rgba(251, 247, 237, 0.92)')) || ''
assert.match(homeCopy, /background:\s*rgba\(251,\s*247,\s*237,\s*0\.92\)/, 'Homepage copy sits on a readable parchment overlay')
assert.match(homeCopy, /backdrop-filter:\s*blur\(12px\)/, 'The homepage panel separates writing from the painting')
const image = fs.readFileSync(path.join(root, 'public', 'illustrations', 'v0-renaissance-landscape.webp'))
assert.equal(image.toString('ascii', 0, 4), 'RIFF')
assert.equal(image.toString('ascii', 8, 12), 'WEBP')
assert.ok(image.length < 150000, 'Full-page artwork stays within its image budget')
const color = name => {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6});`, 'i'))
  assert.ok(match, `Theme defines ${name}`)
  return match[1]
}
const luminance = hex => {
  const [r, g, b] = hex.slice(1).match(/../g).map(channel => {
    const value = parseInt(channel, 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
for (const foreground of ['ink', 'muted', 'plum']) {
  for (const backgroundName of ['paper', 'surface']) {
    const values = [luminance(color(foreground)), luminance(color(backgroundName))].sort((a, b) => b - a)
    assert.ok((values[0] + 0.05) / (values[1] + 0.05) >= 4.5,
      `${foreground} on ${backgroundName} must meet WCAG AA text contrast`)
  }
}
console.log('PASS the full-page Renaissance background, readable homepage panel, and optimized WebP artwork')
console.log('PASS Renaissance theme text colors meet WCAG AA on paper and card surfaces')
