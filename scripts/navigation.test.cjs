const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const root = path.resolve(__dirname, '..')
const navigations = []
const browser = { location: { assign: href => navigations.push(href) } }
function load(relative) {
  const result = { exports: {} }
  const code = ts.transpileModule(fs.readFileSync(path.join(root, relative), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }
  }).outputText
  new Function('module', 'exports', 'require', 'window', code)(result, result.exports, id => {
    if (id === 'next/link') return { __esModule: true, default: props => React.createElement('a', props) }
    if (id.endsWith('.css')) return {}
    if (id.endsWith('/AppInstallSupport')) return { __esModule: true, default: () => null }
    if (id.startsWith('.')) {
      const target = path.join(path.dirname(relative), id)
      return load(fs.existsSync(path.join(root, target + '.tsx')) ? target + '.tsx' : target + '.ts')
    }
    return require(id)
  }, browser)
  return result.exports
}
const Navigation = load('src/components/SiteNavigation.tsx').default
const App = load('src/pages/_app.tsx').default
const StoriesPage = load('src/pages/stories.tsx').default
const globalCss = fs.readFileSync(path.join(root, 'src/styles/globals.css'), 'utf8')
const render = element => renderToStaticMarkup(element)
const fullPageArtwork = globalCss.match(/\.muse-world::after\s*\{([^}]+)\}/)?.[1] || ''
assert.match(fullPageArtwork, /position:\s*fixed/, 'The landscape spans the viewport behind every route')
assert.match(fullPageArtwork, /background-size:[^;]*cover/, 'The landscape fills the viewport')
assert.match(fullPageArtwork, /url\(['"]\/illustrations\/v0-renaissance-landscape\.webp['"]\)/, 'The shared Renaissance landscape is the page backdrop')
const expected = ['Myself', 'My Story', 'Shared Story', 'Archive', 'Pricing']
for (const [pathname, selected] of [
  ['/', null], ['/story', 'My Story'], ['/my-stories', 'My Story'], ['/myself', 'Myself'],
  ['/stories', null], ['/shared', 'Shared Story'], ['/couples', 'Shared Story'], ['/library', 'Archive'],
  ['/demo', null], ['/billing', 'Pricing'], ['/account', null], ['/privacy', null], ['/creator', null]
]) {
  const html = render(React.createElement(Navigation, { pathname }))
  const nav = html.match(/<nav[^>]*>(.*?)<\/nav>/)[1]
  const links = [...nav.matchAll(/<a[^>]*>(.*?)<\/a>/g)]
  const labelText = markup => markup.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').trim()
  assert.match(html, /aria-expanded="false"/, 'The mobile disclosure starts closed')
  assert.match(html, /aria-controls="muse-primary-navigation"/)
  assert.match(html, /<nav id="muse-primary-navigation"[^>]*data-open="false"/, 'One navigation is shared by desktop and mobile')
  assert.deepEqual(links.map(match => labelText(match[1])), expected)
  assert.equal((nav.match(/class="muse-nav-icon/g) || []).length, expected.length, 'Each navigation destination has a matching icon')
  const active = [...nav.matchAll(/<a[^>]*aria-current="page"[^>]*>(.*?)<\/a>/g)].map(match => labelText(match[1]))
  assert.deepEqual(active, selected ? [selected] : [], pathname)
  assert.match(html, /href="\/account"[^>]*aria-label="Settings"/, 'The account icon links to settings')
  if (pathname === '/account') assert.match(html, /href="\/account"[^>]*aria-current="page"/)
  assert.ok(!/creator|operations/.test(nav), 'Private tools are not primary destinations')
}
const recipient = render(React.createElement(Navigation, { pathname: '/shared', recipient: true }))
assert.ok(recipient.includes('Tellumia home'))
assert.ok(!recipient.includes('<nav'), 'Recipients have a quiet brand-only header')
assert.ok(!recipient.includes('<button'), 'Recipients have no empty menu toggle')
const italianNavigation = render(React.createElement(Navigation, { pathname: '/', interfaceLanguage: 'it-IT' }))
assert.ok(italianNavigation.includes('Impostazioni'), 'Interface language updates navigation labels')
assert.ok(italianNavigation.includes('Prezzi'), 'Plans are visible in the localized primary navigation')
assert.ok(italianNavigation.includes('La mia storia') && italianNavigation.includes('Storia condivisa'), 'Story destinations are localized')
const arabicNavigation = render(React.createElement(Navigation, { pathname: '/', interfaceLanguage: 'ar-SA' }))
assert.ok(arabicNavigation.includes('aria-label="القائمة"'), 'The mobile menu has a localized accessible name')
const storiesHub = render(React.createElement(StoriesPage))
const hubLinks = [...storiesHub.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/g)]
assert.ok(hubLinks.some(([, href, label]) => href === '/my-stories' && label.includes('Open My stories')), 'My Story opens the personal story collection')
assert.ok(hubLinks.some(([, href, label]) => href === '/shared#new' && label.includes('Create a Shared Story')), 'Shared Story opens the shared-story creation flow')
assert.equal(hubLinks.length, 2, 'The Stories hub contains only My Story and Shared Story')
assert.ok(!storiesHub.includes('Gift Story'), 'No separate Gift Story offer is shown')
for (const pathname of ['/', '/story', '/library', '/billing', '/privacy', '/creator', '/demo']) {
  const html = render(React.createElement(App, {
    Component: () => React.createElement('main', null, 'Page content'),
    pageProps: {}, router: { pathname }
  }))
  assert.equal((html.match(/aria-label="Main navigation"/g) || []).length, 1, pathname)
  assert.ok(html.indexOf('<header') < html.indexOf('<main'), 'Navigation precedes page content')
  assert.ok(!html.includes('muse-page-illustration'), `${pathname} uses the shared full-page art instead of a confined banner`)
  if (pathname === '/story') {
    assert.ok(/<details[^>]*><summary>Help, privacy and about Tellumia<\/summary>/.test(html), 'Personal reading keeps the footer collapsed')
  }
}
for (const pathname of ['/shared', '/couples']) {
  const html = render(React.createElement(App, {
    Component: () => React.createElement(Navigation, { pathname }),
    pageProps: {}, router: { pathname }
  }))
  assert.equal((html.match(/aria-label="Main navigation"/g) || []).length, 1, 'Gift routes must not get duplicate menus')
  assert.ok(/<details[^>]*><summary>Help, privacy and about Tellumia<\/summary>/.test(html), 'Gift pages keep the full footer collapsed')
}
console.log('PASS My stories hub and Archive navigation, selected routes, private exclusions and recipient simplicity')
