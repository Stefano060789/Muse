const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { createHash } = require('node:crypto')
const ts = require('typescript')
const root = path.resolve(__dirname, '..')
let passed = 0
function check(name, run) { run(); passed++; console.log(`PASS ${name}`) }
function compile(relative) {
  return ts.transpileModule(fs.readFileSync(path.join(root, relative), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }
  }).outputText
}
function load(relative, mocks = {}) {
  const result = { exports: {} }
  new Function('module', 'exports', 'require', compile(relative))(result, result.exports, name => {
    if (name in mocks) return mocks[name]
    if (name === '../lib/storyRomance') return load('src/lib/storyRomance.ts', mocks)
    if (name === '../lib/storyRetention') return load('src/lib/storyRetention.ts', mocks)
    if (name === '../lib/demoPageLocalization' || name === './demoPageLocalization') return load('src/lib/demoPageLocalization.ts', mocks)
    if (name === '../lib/interfaceFlow') return load('src/lib/interfaceFlow.ts', mocks)
    if (name === '../lib/interfacePages') return load('src/lib/interfacePages.ts', mocks)
    if (name === '../lib/storiesHubCopy') return load('src/lib/storiesHubCopy.ts', mocks)
    if (name === '../lib/useAccountPermissions') return { useAccountPermissions: () => ({ ready: true, managed: false, services: false, romance: false }) }
    if (name === '../lib/registrationCopy') return load('src/lib/registrationCopy.ts', mocks)
    if (name === './storyLanguage' || name === '../lib/storyLanguage') return load('src/lib/storyLanguage.ts', mocks)
    throw new Error('Unexpected dependency: ' + name)
  })
  return result.exports
}
function flatten(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return []
  if (Array.isArray(node)) return node.flatMap(flatten)
  if (typeof node !== 'object') return [node]
  return [node, ...flatten(node.props?.children)]
}
const text = node => flatten(node.props?.children).filter(value => typeof value === 'string' || typeof value === 'number').join('')
function component(relative, extra = {}) {
  const state = [], effects = []
  let cursor = 0, tree
  const react = {
    useRef(initial) { const i = cursor++; return state[i] || (state[i] = { current: initial }) },
    useState(initial) {
      const i = cursor++
      if (!(i in state)) state[i] = typeof initial === 'function' ? initial() : initial
      return [state[i], value => { state[i] = typeof value === 'function' ? value(state[i]) : value }]
    },
    useEffect(effect, deps) {
      const i = cursor++, previous = state[i]
      if (!previous || deps.some((value, index) => previous[index] !== value)) effects.push(effect)
      state[i] = deps
    }
  }
  const jsx = (type, props) => ({ type, props: props || {} })
  const loaded = load(relative, {
    react, 'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: 'fragment' },
    'next/head': { __esModule: true, default: 'head' }, 'next/link': { __esModule: true, default: 'link' }, ...extra
  }).default
  const render = props => {
    cursor = 0; tree = loaded(props)
    for (const effect of effects.splice(0)) effect()
    cursor = 0; tree = loaded(props)
    return tree
  }
  const nodes = () => flatten(tree).filter(item => item && typeof item === 'object')
  const find = (type, label) => {
    const node = nodes().find(node => node.type === type && text(node) === label)
    assert.ok(node, `Missing ${type}: ${label}`)
    return node
  }
  const renderChild = node => {
    cursor = 0
    const child = node.type(node.props)
    for (const effect of effects.splice(0)) effect()
    cursor = 0
    return child
  }
  return { render, nodes, find, renderChild }
}
const sample = load('src/lib/sampleStory.ts')
const sampleAudio = require('../src/lib/sampleAudio.json')
check('optional romance defaults stay compact and mode changes reset acknowledgment', () => {
  const changes = [], confirmations = []
  const options = component('src/components/RomanceOptions.tsx')
  const props = { confirmed: false, onChange: value => changes.push(value), onConfirm: value => confirmations.push(value) }
  options.render(props)
  assert.ok(options.find('summary', 'Romance (optional)'))
  const romanceInputs = () => options.nodes().filter(node => node.type === 'input' && node.props.type === 'radio')
  const chooseMode = value => romanceInputs().find(node => node.props.value === value).props.onChange({ target: { value } })
  assert.equal(romanceInputs().length, 3, 'Sweet, spicy and no-romance choices are available as radios')
  chooseMode('spicy')
  assert.deepEqual(changes, ['spicy'])
  assert.deepEqual(confirmations, [false])
  options.render({ ...props, value: 'spicy', confirmed: true })
  assert.equal(romanceInputs().find(node => node.props.value === 'spicy').props.checked, true)
  assert.equal(options.nodes().find(node => node.type === 'input' && node.props.type === 'checkbox').props.checked, true)
  options.render({ ...props, value: 'spicy', showConfirmation: false })
  assert.equal(options.nodes().filter(node => node.type === 'input' && node.props.type === 'checkbox').length, 0, 'Shared creator chooses mode first and acknowledges on final step')
  chooseMode('')
  assert.deepEqual(changes, ['spicy', undefined])
})
check('sample is original static fiction with three choice-based scenes', () => {
  assert.equal(sample.SAMPLE_STORY.scenes.length, 3)
  assert.ok(sample.SAMPLE_STORY.scenes.every(scene => scene.question && scene.choices.length === 3))
})
check('demo can be completed and replayed with no API or storage dependencies', () => {
  const demoCopy = load('src/lib/demoPageLocalization.ts').demoLocalization('en-US')
  const demoStory = sample.SAMPLE_STORY
  const demo = component('src/pages/demo.tsx', {
    '../lib/sampleStory': sample,
    '../lib/demoPageLocalization': { demoLocalization: () => demoCopy },
    '../lib/interfaceLanguage': { useInterfaceLanguage: () => 'en-US' },
    '../components/SampleNarration': { __esModule: true, default: 'sample-narration' }
  })
  demo.render()
  assert.equal(demo.nodes().filter(node => node.type === 'sample-narration').length, 0)
  demo.find('button', demoCopy.copy.openStory).props.onClick(); demo.render()
  let narration = demo.nodes().find(node => node.type === 'sample-narration')
  assert.equal(narration.props.browserOnly, true)
  assert.equal(narration.props.language, 'en-US')
  assert.ok(narration.props.text.includes(demoStory.scenes[0].body))
  assert.ok(demo.nodes().some(node => node.props.children === demoCopy.copy.privacyNotice))
  assert.equal(demo.find('button', demoCopy.copy.continue).props.disabled, true, 'A choice is required before continuing')
  demo.find('button', demoStory.scenes[0].choices[0]).props.onClick(); demo.render()
  assert.equal(demo.find('button', demoCopy.copy.continue).props.disabled, false)
  demo.find('button', demoCopy.copy.continue).props.onClick(); demo.render()
  narration = demo.nodes().find(node => node.type === 'sample-narration')
  assert.ok(narration.props.text.includes(demoStory.scenes[1].body))
  assert.ok(demo.nodes().some(node => node.props.role === 'status' && text(node).includes(demoStory.scenes[0].choices[0])),
    'The next scene carries the previous choice forward')
  demo.find('button', demoStory.scenes[1].choices[1]).props.onClick(); demo.render()
  demo.find('button', demoCopy.copy.continue).props.onClick(); demo.render()
  assert.ok(demo.nodes().find(node => node.type === 'sample-narration').props.text.includes(demoStory.scenes[2].body))
  demo.find('button', demoStory.scenes[2].choices[2]).props.onClick(); demo.render()
  demo.find('button', demoCopy.copy.revealButton).props.onClick(); demo.render()
  assert.ok(demo.nodes().some(node => node.type === 'ol' && node.props.children.length === 3))
  assert.ok(demo.nodes().some(node => node.props.href === '/shared#new'))
  demo.find('button', demoCopy.copy.restart).props.onClick(); demo.render()
  assert.ok(demo.find('button', demoCopy.copy.openStory))
  assert.equal(demo.nodes().filter(node => node.type === 'sample-narration').length, 0)
  demo.find('button', demoCopy.copy.openStory).props.onClick(); demo.render()
  assert.ok(!demo.nodes().some(node => node.type === 'button' && text(node) === demoCopy.copy.revealButton),
    'The ending cannot be skipped')
})
check('committed sample recording files match their integrity manifest', () => {
  const hash = value => createHash('sha256').update(value).digest('hex')
  for (const recording of Object.values(sampleAudio)) {
    assert.match(recording.textHash, /^[a-f0-9]{64}$/)
    assert.match(recording.src, /^\/sample-audio\/[a-z0-9-]+\.mp3$/)
    const audio = fs.readFileSync(path.join(root, 'public', recording.src))
    assert.equal(audio.length, recording.bytes)
    assert.equal(hash(audio), recording.audioHash)
    assert.ok(recording.src.endsWith(`-${recording.audioHash.slice(0, 12)}.mp3`))
    assert.ok(audio.length > 1000)
    assert.equal(audio[0], 255)
    assert.equal(audio[1] & 224, 224)
  }
})
check('sample audio requires a Play tap, surfaces failures and never switches to device speech', () => {
  let narrationOptions, narrationInitializations = 0, browserChunkLoads = 0
  const browserCopy = load('src/lib/demoPageLocalization.ts').demoLocalization('it-IT').copy
  const player = component('src/components/SampleNarration.tsx', {
    'next/dynamic': { __esModule: true, default: loader => {
      return props => ({ type: 'browser-sample-narration', props, loadChunk: () => { browserChunkLoads++; return loader() } })
    } }
  })
  const props = { src: sampleAudio['scene-1'].src, label: 'Listen to this scene' }
  player.render(props)
  assert.equal(browserChunkLoads, 0, 'Prerecorded narration does not load the browser-speech chunk')
  assert.equal(narrationInitializations, 0, 'Prerecorded narration does not initialize device speech')
  const recordedTree = () => {
    const recordedComponent = player.nodes().find(node => typeof node.type === 'function')
    assert.ok(recordedComponent, 'English narration uses the prerecorded-audio component')
    return flatten(player.renderChild(recordedComponent)).filter(node => node && typeof node === 'object')
  }
  const audio = recordedTree().find(node => node.type === 'audio')
  assert.equal(audio.props.src, props.src)
  assert.equal(audio.props.controls, true)
  assert.equal(audio.props.preload, 'none')
  assert.equal(audio.props.autoPlay, undefined)
  assert.equal(audio.props.loop, undefined)
  audio.props.onError(); player.render(props)
  assert.ok(recordedTree().some(node => node.props.role === 'alert' && text(node).includes('has not switched to a device voice')))
  const retryAudio = recordedTree().find(node => node.type === 'audio')
  retryAudio.props.onLoadedMetadata(); player.render(props)
  assert.equal(recordedTree().filter(node => node.props.role === 'alert').length, 0)
  const browserProps = { browserOnly: true, language: 'it-IT', label: browserCopy.listenScene, text: 'Una scena tradotta.', copy: browserCopy }
  player.render(browserProps)
  const browserComponent = player.nodes().find(node => typeof node.type === 'function')
  assert.ok(browserComponent, 'Translated narration uses the browser-only narration component')
  assert.equal(browserComponent.type(browserComponent.props).type, 'browser-sample-narration')
  assert.equal(browserComponent.props.language, 'it-IT')
  assert.equal(browserComponent.props.text, 'Una scena tradotta.')
  const browserSpeech = component('src/components/BrowserSampleNarration.tsx', {
    './NarrationControls': { __esModule: true, default: 'narration-controls' },
    '../lib/useNarration': {
      useNarration: (metadata, mood, context, options) => {
        narrationInitializations++
        narrationOptions = { metadata, mood, context, options }
        return { busy: false, supported: true, error: '', loading: false, paused: false, canPause: false,
          immersive: { voiceVolume: 0 }, speak() {}, pause() {}, resume() {}, stop() {} }
      }
    }
  })
  browserSpeech.render(browserProps)
  const browserTree = browserSpeech.nodes().length ? browserSpeech.nodes()[0] : null
  assert.ok(browserTree)
  const browserNodes = flatten(browserTree).filter(node => node && typeof node === 'object')
  assert.equal(narrationOptions.metadata.narrationLanguage, 'it-IT')
  assert.equal(narrationOptions.options.browserOnly, true)
  assert.ok(narrationInitializations > 0, 'Device narration initializes for translated browser speech')
  assert.equal(browserNodes.filter(node => node.type === 'audio').length, 0)
  assert.ok(browserNodes.some(node => text(node).includes(browserCopy.narrationNotice)))
  assert.ok(browserNodes.some(node => node.type === 'details'), 'The sample provides voice and volume controls')
  assert.ok(browserNodes.some(node => node.props.role === 'status' && text(node).includes(browserCopy.narrationMuted)),
    'A saved zero voice volume is explained without red error styling')
  assert.ok(browserNodes.some(node => text(node).includes(browserCopy.narrationTroubleshooting)),
    'Silent playback has explicit, neutral troubleshooting guidance')
  assert.ok(browserNodes.some(node => node.type === 'button' && text(node) === browserCopy.listenScene))
})
check('pre-send requires complete preview, answer and attachment checks and resets for uploads', () => {
  let ready
  const preview = component('src/components/PreSendCheck.tsx')
  const props = {
    story: { ownerToken: 'owner', expiresAt: null, brief: { message: 'Private reveal', solution: 'Secret answer', gift: { dedication: 'Public dedication' } }, content: { scenes: [{ title: 'First', body: 'Public body', clue: 'Public clue' }, { title: 'Last', body: 'Last body', clue: 'Last clue' }] } },
    hasMedia: true, hasVoice: true, uploadPending: false, onReady: value => { ready = value }
  }
  preview.render(props)
  assert.equal(ready, false)
  preview.find('button', 'Preview the recipient experience').props.onClick(); preview.render(props)
  assert.equal(JSON.stringify(preview.nodes()).includes('Secret answer'), false)
  assert.equal(JSON.stringify(preview.nodes()).includes('Private reveal'), false)
  preview.find('button', 'Review story scenes').props.onClick(); preview.render(props)
  preview.find('button', 'Next scene').props.onClick(); preview.render(props)
  preview.find('button', 'I reviewed the clues').props.onClick(); preview.render(props)
  assert.ok(preview.nodes().some(node => node.type === 'a' && node.props.href === '/library#shared-stories-heading'),
    'Review completion offers a direct route to saved gift stories')
  for (const input of preview.nodes().filter(node => node.type === 'input')) input.props.onChange({ target: { checked: true } })
  preview.render(props)
  assert.equal(ready, true)
  preview.render({ ...props, uploadPending: true }); preview.render({ ...props, uploadPending: true })
  assert.equal(ready, false)
  preview.render(props)
  assert.equal(ready, false)
})
check('expired or missing-reveal stories cannot pass the pre-send readiness check', () => {
  let ready
  const preview = component('src/components/PreSendCheck.tsx')
  const props = { story: { ownerToken: 'owner', expiresAt: '2000-01-01', brief: { message: '' }, content: { scenes: [{ title: 'Scene', body: 'Body', clue: 'Clue' }] } }, hasMedia: false, hasVoice: true, uploadPending: false, onReady: value => { ready = value } }
  preview.render(props); preview.find('button', 'Preview the recipient experience').props.onClick(); preview.render(props)
  preview.find('button', 'Review story scenes').props.onClick(); preview.render(props)
  preview.find('button', 'I reviewed the clues').props.onClick(); preview.render(props)
  for (const input of preview.nodes().filter(node => node.type === 'input')) input.props.onChange({ target: { checked: true } })
  preview.render(props)
  assert.equal(ready, false)
})
check('manifest uses only generic launch URLs and valid Tellumia PNG icons', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'public', 'manifest.webmanifest')))
  assert.equal(manifest.start_url, '/')
  assert.equal(manifest.scope, '/')
  assert.equal(manifest.display, 'standalone')
  for (const icon of manifest.icons) {
    const bytes = fs.readFileSync(path.join(root, 'public', icon.src))
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG')
    const [width, height] = icon.sizes.split('x').map(Number)
    assert.equal(bytes.readUInt32BE(16), width)
    assert.equal(bytes.readUInt32BE(20), height)
  }
})
check('service worker claims scope but does not intercept/cache private requests', () => {
  const events = {}
  let activated = false
  vm.runInNewContext(fs.readFileSync(path.join(root, 'public', 'sw.js'), 'utf8'), {
    self: { addEventListener(name, listener) { events[name] = listener }, skipWaiting() {}, clients: { claim() { activated = true; return Promise.resolve() } } },
    caches: new Proxy({}, { get() { throw new Error('No CacheStorage access allowed') } })
  })
  events.install()
  events.activate({ waitUntil() {} })
  assert.equal(activated, true)
  events.fetch({ request: { url: 'https://muse.example/shared#play=PRIVATE' }, respondWith() { throw new Error('Private requests must remain network-only') } })
})
check('Myself restores, dictates, explores topics and saves editable reflections locally', () => {
  let saved = '', savedReflection, receiver, cancelled = 0, stopped = 0, failSave = false, selectedLanguage
  const touches = component('src/pages/myself.tsx', {
    '../lib/storyPreferences': { loadStoryPreferences: () => ({ language: 'en-US', duration: 10 }) },
    '../lib/profile': {
      loadMuseProfile: () => ({ about: 'I love gardens.', keypoints: ['I love gardens'] }),
      saveMuseProfile(value) { if (failSave) throw new Error('Storage is full'); saved = value; return { about: value, keypoints: [value] } },
      saveMuseProfileReflection(topic, value) {
        if (failSave) throw new Error('Storage is full')
        savedReflection = { topic, value }
        return { about: `${topic}: ${value}`, keypoints: [`${topic}: ${value}`] }
      }
    },
    '../lib/interfaceLanguage': { useInterfaceLanguage: () => 'en-US' },
    '../lib/useStoryInteraction': { useStoryInteraction(_before, language) {
      selectedLanguage = language
      return { recordingTarget: '', ready: false, error: '',
        dictate(_target, callback) { receiver = callback }, stopRecording() { stopped++ }, cancelRecording() { cancelled++ } }
    } },
    '../components/DictationButton': { __esModule: true, default: 'dictation' },
    '../lib/storyLanguage': { STORY_LANGUAGES: [{ code: 'en-US', label: 'English' }, { code: 'ar-SA', label: 'Arabic' }] }
  })
  touches.render()
  const field = () => touches.nodes().find(node => node.type === 'textarea' && node.props['aria-label'] === 'About yourself')
  assert.equal(field().props.value, 'I love gardens.')
  touches.nodes().find(node => node.type === 'select').props.onChange({ target: { value: 'ar-SA' } })
  touches.render()
  assert.equal(selectedLanguage, 'ar-SA')
  const dictationLabel = load('src/lib/interfaceFlow.ts').interfaceFlowText('dictate', 'en-US')
  const dictation = touches.nodes().find(node => node.type === 'dictation' && node.props.label === dictationLabel)
  dictation.props.onStart(); receiver('I enjoy walking outdoors.'); dictation.props.onStop()
  touches.render()
  assert.equal(stopped, 1)
  assert.equal(field().props.value, 'I enjoy walking outdoors.')
  field().props.onFocus()
  field().props.onChange({ target: { value: 'I enjoy peaceful walks.' } })
  touches.render()
  touches.find('button', 'Save personal touches').props.onClick()
  touches.render()
  assert.equal(saved, 'I enjoy peaceful walks.')
  assert.ok(cancelled >= 3)
  assert.ok(touches.nodes().some(node => node.props.role === 'status' && text(node) === load('src/lib/interfaceFlow.ts').interfaceFlowText('saved', 'en-US')))
  failSave = true
  field().props.onChange({ target: { value: 'Keep this unsaved text.' } })
  touches.render()
  touches.find('button', 'Save personal touches').props.onClick()
  touches.render()
  assert.equal(field().props.value, 'Keep this unsaved text.')
  assert.ok(touches.nodes().some(node => node.props.role === 'alert' && text(node) === 'Storage is full'))
  failSave = false
  touches.find('button', 'Show me a topic').props.onClick()
  touches.render()
  const topic = touches.nodes().find(node => node.props.role === 'status' && text(node))
  assert.ok(topic && text(topic).length > 0, 'A topic is shown for reflection')
  const topicAnswer = () => touches.nodes().find(node => node.type === 'textarea' && node.props['aria-label'] === 'Your reflection')
  const reflectionDictation = touches.nodes().find(node => node.type === 'dictation' && node.props.label === `${dictationLabel} · ${load('src/lib/interfacePages.ts').interfacePageText('yourReflection', 'en-US')}`)
  reflectionDictation.props.onStart()
  receiver('A friend helped me see things differently.')
  reflectionDictation.props.onStop()
  touches.render()
  assert.equal(topicAnswer().props.value, 'A friend helped me see things differently.')
  touches.find('button', 'Save this reflection to memories').props.onClick()
  touches.render()
  assert.equal(savedReflection.topic, text(topic))
  assert.equal(savedReflection.value, 'A friend helped me see things differently.')
  const memoryLabel = load('src/lib/interfacePages.ts').interfacePageText('memory', 'en-US')
  assert.ok(touches.nodes().some(node => node.type === 'input' && node.props['aria-label'] === `${memoryLabel} 1` && node.props.value.endsWith('A friend helped me see things differently.')))
  assert.ok(touches.nodes().some(node => node.props.href === '/story?new=1'))
  assert.ok(touches.nodes().some(node => node.type === 'h1' && text(node) === 'Myself'))
})
check('home exposes two clear creation paths, demo and saved stories', () => {
  const interfaceCopy = load('src/lib/interfaceLanguage.ts', { react: { useEffect() {}, useState: () => ['en-US', () => {}] } })
  const home = component('src/pages/index.tsx', {
    '../components/InstallApp': { __esModule: true, default: 'install' },
    '../lib/interfaceLanguage': { interfaceText: interfaceCopy.interfaceText, useInterfaceLanguage: () => 'en-US' },
    '../lib/storyLibrary': {
      loadStoryLibrary: () => ({ library: { entries: [] }, error: null }),
      selectPersonalStory() {}
    }
  })
  const previousWindow = global.window
  global.window = { addEventListener() {}, removeEventListener() {} }
  try {
    home.render()
    for (const href of ['/my-stories', '/shared#new', '/demo']) assert.ok(home.nodes().some(node => node.props.href === href), href)
    assert.ok(home.nodes().some(node => node.props.href === '/my-stories' && node.props['aria-labelledby'] === 'personal-story-title'))
    assert.ok(home.nodes().some(node => node.props.href === '/shared#new' && node.props['aria-labelledby'] === 'shared-story-title'))
    assert.ok(home.nodes().some(node => node.type === 'h2' && text(node) === 'Shared Story'))
    assert.ok(home.nodes().some(node => node.type === 'h2' && text(node) === 'My Story'))
    assert.ok(home.nodes().some(node => text(node) === 'For someone else'), 'The shared-story path is clearly identified')
    assert.ok(home.nodes().some(node => text(node) === 'Just for you'), 'The personal-story path is clearly identified')
    assert.ok(home.nodes().some(node => node.props.href === '/myself' && text(node).includes('Myself')), 'Myself remains available from Home')
    assert.ok(home.nodes().some(node => node.type === 'h1' && /A story to get lost in/.test(text(node))))
    assert.equal(home.nodes().filter(node => node.type === 'section').length, 2, 'Home contains only the hero and story choices, without long feature sections')
    assert.equal(home.nodes().some(node => node.type === 'textarea'), false, 'Personal touches no longer clutter Home')
    assert.equal(home.nodes().some(node => node.type === 'details'), false, 'Home has no hidden secondary-information section')
  } finally {
    if (previousWindow === undefined) delete global.window
    else global.window = previousWindow
  }
})
async function installationChecks() {
  const savedWindow = global.window
  const savedNavigator = Object.getOwnPropertyDescriptor(global, 'navigator')
  const savedEnv = process.env.NODE_ENV
  const listeners = new Map()
  const browser = {
    isSecureContext: true,
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener: (name, fn) => listeners.set(name, fn),
    removeEventListener: name => listeners.delete(name)
  }
  const navigator = { userAgent: 'Android Chrome', standalone: false }
  global.window = browser
  Object.defineProperty(global, 'navigator', { configurable: true, value: navigator })
  try {
    const install = component('src/components/InstallApp.tsx')
    install.render()
    let prompted = 0, prevented = false
    listeners.get('beforeinstallprompt')({ preventDefault() { prevented = true }, async prompt() { prompted++ }, userChoice: Promise.resolve({ outcome: 'dismissed' }) })
    install.render()
    await install.find('button', 'Install Tellumia').props.onClick()
    install.render()
    assert.equal(prompted, 1)
    assert.equal(prevented, true)
    assert.ok(install.nodes().some(node => node.props.role === 'status' && /cancelled/.test(text(node))))
    listeners.get('beforeinstallprompt')({ preventDefault() {}, async prompt() { throw new Error('No prompt') }, userChoice: Promise.resolve({ outcome: 'accepted' }) })
    install.render()
    await install.find('button', 'Install Tellumia').props.onClick()
    install.render()
    assert.ok(install.nodes().some(node => node.props.role === 'status' && /could not open/.test(text(node))))
    navigator.userAgent = 'iPhone'
    const ios = component('src/components/InstallApp.tsx'); ios.render()
    assert.ok(ios.nodes().some(node => /Share, then Add to Home Screen/.test(text(node))))
    browser.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} })
    const standalone = component('src/components/InstallApp.tsx'); standalone.render()
    assert.equal(standalone.nodes().length, 0)
    console.log('PASS install prompt dismissal/errors, iPhone instructions and installed mode')
    passed++

    let registrations = 0
    navigator.serviceWorker = { async register(url, options) { registrations++; assert.equal(url, '/sw.js'); assert.equal(options.scope, '/'); throw new Error('Offline') } }
    process.env.NODE_ENV = 'production'
    const support = component('src/components/AppInstallSupport.tsx')
    support.render(); await new Promise(resolve => setImmediate(resolve)); support.render()
    assert.equal(registrations, 1)
    assert.ok(support.nodes().some(node => node.props.role === 'status' && /could not load/.test(text(node))))
    browser.isSecureContext = false
    component('src/components/AppInstallSupport.tsx').render()
    assert.equal(registrations, 1, 'Insecure connections must not register workers')
    process.env.NODE_ENV = 'development'; browser.isSecureContext = true
    component('src/components/AppInstallSupport.tsx').render()
    assert.equal(registrations, 1, 'Development mode must not register workers')
    console.log('PASS worker registration is production/secure only with visible failure')
    passed++
    console.log(`${passed} onboarding/install/pre-send checks passed`)
  } finally {
    global.window = savedWindow
    if (savedNavigator) Object.defineProperty(global, 'navigator', savedNavigator)
    else delete global.navigator
    if (savedEnv === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = savedEnv
  }
}
installationChecks().catch(error => { console.error(error); process.exitCode = 1 })
