const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const root = path.resolve(__dirname, '..')
const consentVersion = plain('src/lib/legalContact.ts').MUSE_AI_CONSENT_VERSION
const { fitTextareaToContent } = plain('src/lib/textareaVisibility.ts')
function compile(file) {
  return ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }
  }).outputText
}
function plain(file, browser) {
  const module = { exports: {} }
  new Function('module', 'exports', 'require', 'window', compile(file))(module, module.exports, id => id.startsWith('.') ? plain(path.join(path.dirname(file), id + '.ts'), browser) : require(id), browser)
  return module.exports
}
function flatten(node) {
  if (node == null || typeof node === 'boolean') return []
  if (Array.isArray(node)) return node.flatMap(flatten)
  return typeof node === 'object' ? [node, ...flatten(node.props?.children)] : [node]
}
const label = node => flatten(node.props?.children).filter(value => ['string', 'number'].includes(typeof value)).join('')
async function main() {
  const fakeResponseTextarea = { style: {}, scrollHeight: 420, scrollTop: 0 }
  fitTextareaToContent(fakeResponseTextarea, 1000, true)
  assert.equal(fakeResponseTextarea.style.height, '288px', 'Long dictation grows the answer field up to its viewport-safe limit')
  assert.equal(fakeResponseTextarea.scrollTop, 420, 'Dictation keeps the newest transcript visible inside the answer field')
  fakeResponseTextarea.scrollTop = 90
  fakeResponseTextarea.scrollHeight = 120
  fitTextareaToContent(fakeResponseTextarea, 1000, false)
  assert.equal(fakeResponseTextarea.style.height, '120px', 'Short typed answers grow naturally')
  assert.equal(fakeResponseTextarea.scrollTop, 90, 'Editing earlier text does not force the answer field to the end')
  let cursor = 0, tree
  const slots = [], effects = [], requests = [], storage = new Map()
  const timers = new Map()
  let nextTimer = 0
  let loadedStory = null
  let interactionRecordingTarget = ''
  let stopRecordingCalls = 0, dictateCalls = 0
  let profile = null
  let selectedDictationLanguage
  let transcriptReceiver
  let respondSuccessfully = false
  let confirmDeletion = true, deletionSuccess = false, removalFails = false
  const removals = []
  let responseGate
  let accountRequest
  let chapterResponse
  let recapEntries = []
  let failureStatus = 503, failureSnapshot
  const browserEvents = new Map()
  let interfaceLocale = 'en-US'
  let cloudProvider = 'browser', cloudConsent = false
  let narrationStops = 0
  const narrationCalls = []
  const react = {
    useState(initial) {
      const i = cursor++
      if (!(i in slots)) slots[i] = typeof initial === 'function' ? initial() : initial
      return [slots[i], value => { slots[i] = typeof value === 'function' ? value(slots[i]) : value }]
    },
    useRef(initial) { const i = cursor++; return slots[i] ||= { current: initial } },
    useMemo(fn) { cursor++; return fn() },
    useEffect(fn, deps) {
      const i = cursor++, previous = slots[i]
      if (!previous || deps.some((value, index) => value !== previous.deps[index])) {
        effects.push(() => {
          previous?.cleanup?.()
          const next = { deps, cleanup: fn() }
          slots[i] = next
        })
      }
      if (!previous) slots[i] = { deps }
    }
  }
  const jsx = (type, props) => ({ type, props: props || {} })
  const module = { exports: {} }
  const mockRequire = id => {
    if (id === 'react') return react
    if (id === 'react/jsx-runtime') return { jsx, jsxs: jsx, Fragment: 'fragment' }
    if (id === 'next/head' || id === 'next/link' || id.startsWith('../components/')) return { __esModule: true, default: id }
    if (id.endsWith('/accountClient')) return { accountFetch: (...args) => accountRequest(...args) }
    if (id.endsWith('/story')) return { loadPersonalStory: () => loadedStory, savePersonalStory() {} }
    if (id.endsWith('/profile')) return {
      loadMuseProfile: () => profile,
      saveMuseProfile: about => { profile = { about, keypoints: [about] }; return profile }
    }
    if (id.endsWith('/storyLibrary')) return {
      loadStoryLibrary: () => ({ library: { entries: recapEntries }, error: null }),
      removeLibraryEntry(kind, id) {
        if (removalFails) throw new Error('Browser storage unavailable')
        removals.push({ kind, id })
      }
    }
    if (id.endsWith('/storyRecap')) return plain('src/lib/storyRecap.ts')
    if (id.endsWith('/storyLanguage')) return plain('src/lib/storyLanguage.ts')
    if (id.endsWith('/interfacePages')) return plain('src/lib/interfacePages.ts')
    if (id.endsWith('/interfaceFlow')) return plain('src/lib/interfaceFlow.ts')
    if (id.endsWith('/audioControlsCopy')) return plain('src/lib/audioControlsCopy.ts')
    if (id.endsWith('/useAccountPermissions')) return { useAccountPermissions: () => ({ managed: false, services: false, romance: false, ready: true }) }
    if (id.endsWith('/journeyLimits')) return plain('src/lib/journeyLimits.ts')
    if (id.endsWith('/chapterRecoveryCopy')) return plain('src/lib/chapterRecoveryCopy.ts')
    if (id.endsWith('/textareaVisibility')) return plain('src/lib/textareaVisibility.ts')
    if (id.endsWith('/interfaceLanguage')) return { useInterfaceLanguage: () => interfaceLocale, interfaceText: () => 'Settings' }
    if (id.endsWith('/browserDrafts')) return plain('src/lib/browserDrafts.ts', browser)
    if (id.endsWith('/storyPreferences')) return plain('src/lib/storyPreferences.ts', browser)
    if (id.endsWith('/personalDraft')) return plain('src/lib/personalDraft.ts', browser)
    if (id.endsWith('/personalStoryDifficulty')) return plain('src/lib/personalStoryDifficulty.ts')
    if (id.endsWith('/storyRomance')) return plain('src/lib/storyRomance.ts')
    if (id.endsWith('/registrationCopy')) return plain('src/lib/registrationCopy.ts')
    if (id.endsWith('/legalContact')) return { hasExplicitConsent: value => value === true, MUSE_AI_CONSENT_VERSION: consentVersion }
    if (id.endsWith('/useNarration')) return { useNarration: () => ({
      stop() { narrationStops++ }, speak(...args) { narrationCalls.push(args); return Promise.resolve() },
      provider: cloudProvider, cloudConsent, setCloudConsent(value) { cloudConsent = value },
      setDeviceOnly(value) { cloudProvider = value ? 'browser' : 'google'; cloudConsent = false }
    }), NarrationButton: 'narration' }
    if (id.endsWith('/useStoryInteraction')) return { useStoryInteraction: (_before, language) => { selectedDictationLanguage = language; return ({
      recordingTarget: interactionRecordingTarget, ready: true, error: '',
      stopRecording() { stopRecordingCalls++ }, cancelRecording() { interactionRecordingTarget = '' },
      dictate(_target, receive) { dictateCalls++; transcriptReceiver = receive }
    }) } }
    throw new Error('Unexpected dependency: ' + id)
  }
  const browser = {
    confirm() { return confirmDeletion },
    addEventListener(name, handler) { browserEvents.set(name, handler) },
    removeEventListener(name, handler) { if (browserEvents.get(name) === handler) browserEvents.delete(name) },
    setTimeout(callback, delay) { const id = ++nextTimer; timers.set(id, { callback, delay }); return id },
    clearTimeout(id) { timers.delete(id) },
    localStorage: {
    getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key)
  } }
  new Function('module', 'exports', 'require', 'window', 'fetch', 'requestAnimationFrame', compile('src/pages/story.tsx'))(
    module, module.exports, mockRequire, browser, accountRequest = async (_url, options) => {
      const body = JSON.parse(options.body)
      requests.push(body)
      if (body.action === 'continue' && chapterResponse) {
        if (chapterResponse.story) loadedStory = chapterResponse.story
        return { ok: true, json: async () => chapterResponse }
      }
      if (body.action === 'delete') return { ok: deletionSuccess, json: async () => deletionSuccess ? { deleted: true } : { error: 'Deletion denied' } }
      if (body.action === 'respond' && responseGate) await responseGate
      if (body.action === 'conclude') {
        loadedStory = { ...loadedStory, journey: { ...loadedStory.journey, revision: loadedStory.journey.revision + 1, status: 'concluded' },
          currentStep: 1, scenes: [...loadedStory.scenes.slice(0, 1), { title: 'The conclusion', body: 'The door closes and the garden is safe.', question: '', choices: [] }] }
      }
      if (respondSuccessfully) return { ok: true, json: async () => ({
        story: body.action === 'respond' ? { ...loadedStory, journey: { ...loadedStory.journey, revision: 1 } } : loadedStory
      }) }
      return { ok: false, status: failureStatus, json: async () => ({ error: 'Synthetic generation failure; no paid call.', ...(failureSnapshot ? { snapshot: failureSnapshot, story: null } : {}) }) }
    }, callback => callback()
  )
  const flush = async () => {
    for (let i = 0; i < 4; i++) {
      cursor = 0; tree = module.exports.default()
      for (const effect of effects.splice(0)) effect()
      await new Promise(resolve => setImmediate(resolve))
    }
  }
  const nodes = () => flatten(tree).filter(node => node && typeof node === 'object')
  const find = (type, name) => {
    const result = nodes().find(node => node.type === type && label(node) === name)
    assert.ok(result, `Missing ${type}: ${name}`)
    return result
  }
  const click = async name => { find('button', name).props.onClick(); await flush() }
  const visible = () => nodes().filter(node => node.type === 'fieldset' && !node.props.hidden)
  await flush()
  assert.equal(nodes().find(node => node.type === 'main').props.lang, 'en-US')
  assert.ok(!nodes().some(node => node.props.role === 'status' && label(node) === 'Draft saved in this browser.'),
    'Automatic browser draft saves stay quiet in the creation flow')
  assert.ok(!nodes().some(node => node.type === 'a' && node.props.href === '/my-stories'),
    'Creation has no redundant return link above the wizard')
  assert.ok(!nodes().some(node => node.props.href === '/account'),
    'An unsigned user can explore the new-story flow without a distracting sync prompt')
  assert.ok(!nodes().some(node => node.type === 'p' && label(node) === 'A story for you'),
    'The redundant creation eyebrow is removed')
  interfaceLocale = 'it-IT'
  await flush()
  assert.equal(nodes().find(node => node.type === 'main').props.lang, 'it-IT')
  assert.ok(nodes().some(node => node.type === 'label' && label(node).includes('Che storia hai in mente? (facoltativo)')) &&
    nodes().some(node => node.type === 'label' && label(node).includes('Cosa vorresti cambiare o migliorare? (facoltativo)')),
    'Italian creation presents separate story idea and improvement goal inputs')
  assert.equal(nodes().find(node => node.type === 'ol').props['aria-label'], 'Fasi della storia')
  assert.equal(nodes().find(node => node.props['aria-label'] === 'Lingua della storia').props.value, 'en-US',
    'Story language accessibility label follows the interface locale without changing story language')
  assert.ok(nodes().some(node => node.type === 'button' && label(node) === 'Continua'),
    'Mounted story controls follow the current interface language')
  interfaceLocale = 'en-US'
  await flush()
  assert.equal(visible().length, 1)
  assert.equal(visible()[0].props.disabled, false)
  const moodButtons = flatten(visible()[0]).filter(node => node?.type === 'button' && node.props.className === 'muse-mood')
  assert.equal(moodButtons.length, 4)
  assert.equal(moodButtons.filter(node => node.props['aria-pressed']).length, 1, 'One mood is selected')
  assert.ok(moodButtons.every(node => flatten(node).some(child => child?.type === 'span' && child.props['aria-hidden'] === 'true')),
    'Mood illustrations are decorative and keep their text labels')
  assert.equal(requests.length, 0)
  await click('Continue')
  assert.equal(visible().length, 1)
  assert.ok(nodes().some(node => node.type === 'label' && label(node).includes('What story do you have in mind? (optional)')) &&
    nodes().some(node => node.type === 'label' && label(node).includes('What would you like to change or improve? (optional)')),
    'English creation presents separate story idea and improvement goal inputs')
  assert.ok(!nodes().some(node => node.props.href === '/myself'), 'Personal touches stay inside creation')
  assert.ok(nodes().some(node => node.type === 'fieldset' && flatten(node).some(child => child?.type === '../components/RomanceOptions')),
    'Romance is in the mood step')
  const language = nodes().find(node => node.props['aria-label'] === 'Story language')
  language.props.onChange({ target: { value: 'ar-SA' } })
  const difficulty = nodes().find(node => node.props['aria-label'] === 'Story difficulty')
  assert.ok(difficulty, 'My Story offers a difficulty selection')
  assert.deepEqual(flatten(difficulty).filter(node => node?.type === 'option').map(option => option.props.value),
    ['gentle', 'easy', 'balanced', 'challenging', 'expert'])
  difficulty.props.onChange({ target: { value: 'expert' } })
  nodes().find(node => node.props['aria-label'] === 'What story do you have in mind? (optional)').props.onChange({ target: { value: 'A fictional evening in a garden.' } })
  nodes().find(node => node.props['aria-label'] === 'What would you like to change or improve? (optional)').props.onChange({ target: { value: 'A gentle change in perspective.' } })
  nodes().find(node => node.props['aria-label'] === 'What should Tellumia remember?').props.onChange({ target: { value: 'I love gardens' } })
  await flush()
  const profileDictation = nodes().find(node => node.type === '../components/DictationButton')
  profileDictation.props.onStart()
  transcriptReceiver('I love gardens')
  profileDictation.props.onStop()
  await flush()
  assert.equal(nodes().find(node => node.props['aria-label'] === 'What should Tellumia remember?').props.value, 'I love gardens',
    'Inline personal touches retain dictated text')
  await click('Save')
  assert.equal(profile.about, 'I love gardens')
  assert.equal(nodes().find(node => node.type === 'input' && node.props.type === 'checkbox').props.checked, true,
    'Saved memories are included by default')
  assert.equal(nodes().find(node => node.props['aria-label'] === 'What story do you have in mind? (optional)').props.value, 'A fictional evening in a garden.')
  assert.equal(nodes().find(node => node.props['aria-label'] === 'What would you like to change or improve? (optional)').props.value, 'A gentle change in perspective.')
  await flush()
  await click('Continue')
  assert.equal(visible().length, 1)
  assert.ok(flatten(visible()[0]).some(node => node === 'A fictional evening in a garden.'))
  cloudProvider = 'google'
  await flush()
  const narrationConsent = nodes().find(node => node.type === '../components/ExplicitConsent' && label(node).startsWith('Enable optional narration'))
  assert.ok(narrationConsent, 'Optional Google permission is offered before creating the story')
  assert.equal(narrationConsent.props.checked, false)
  narrationConsent.props.onChange(true)
  cloudProvider = 'browser'
  await click('Back')
  assert.equal(nodes().find(node => node.props['aria-label'] === 'What story do you have in mind? (optional)').props.value, 'A fictional evening in a garden.')
  assert.equal(nodes().find(node => node.props['aria-label'] === 'Story language').props.value, 'ar-SA')
  await click('Continue')
  await click('Create story')
  const consentCopy = flatten(tree).filter(value => typeof value === 'string').join(' ')
  assert.ok(consentCopy.includes('Tellumia’s AI') && consentCopy.includes('until I delete it'))
  assert.ok(!consentCopy.includes('30 days'))
  assert.equal(requests.length, 0, 'AI consent still required')
  nodes().find(node => node.type === '../components/RomanceOptions').props.onChange('spicy')
  await flush()
  nodes().find(node => node.type === '../components/ExplicitConsent').props.onChange(true)
  await flush()
  await click('Create story')
  assert.equal(requests.length, 0, 'Romance confirmation still required')
  nodes().find(node => node.type === '../components/RomanceOptions').props.onConfirm(true)
  await flush()
  await click('Back')
  nodes().find(node => node.props['aria-label'] === 'What story do you have in mind? (optional)').props.onChange({ target: { value: 'A changed fictional evening.' } })
  await flush()
  await click('Continue')
  assert.equal(nodes().find(node => node.type === '../components/RomanceOptions').props.confirmed, true,
    'Romance acknowledgment survives unrelated wizard details')
  nodes().find(node => node.type === '../components/RomanceOptions').props.onConfirm(true)
  nodes().find(node => node.type === '../components/ExplicitConsent').props.onChange(true)
  await flush()
  await click('Create story')
  assert.equal(requests.length, 1)
  assert.equal(requests[0].language, 'ar-SA')
  assert.equal(requests[0].difficulty, 'expert')
  assert.equal(requests[0].romance, 'spicy')
  assert.equal(requests[0].romanceConfirmed, true)
  assert.equal(requests[0].storyIdea, 'A changed fictional evening.')
  assert.equal(requests[0].improvementGoal, 'A gentle change in perspective.')
  assert.deepEqual(requests[0].profileKeypoints, ['I love gardens'])
  assert.ok(nodes().some(node => node.props.role === 'alert' && label(node).includes('Synthetic generation failure')))
  assert.equal(visible()[0].props.disabled, true, 'Saved pending preparation prevents accidental duplicate generation')
  assert.ok(!nodes().some(node => node.type === 'button' && label(node).includes('Sync saved progress')))
  await click('Discard draft')
  const savedCreation = JSON.parse(storage.get('muse-personal-creation-draft'))
  assert.equal(savedCreation.language, 'ar-SA')
  assert.equal(savedCreation.difficulty, 'expert', 'The new expert difficulty is saved in the creation draft')
  assert.equal(plain('src/lib/personalDraft.ts').isPersonalDraft({ ...savedCreation, difficulty: 'easy' }), true,
    'The new easy difficulty is accepted when restoring a draft')
  assert.equal(savedCreation.storyIdea, 'A changed fictional evening.')
  assert.equal(savedCreation.improvementGoal, 'A gentle change in perspective.')
  assert.equal('aiConsent' in savedCreation, false, 'Drafts never persist AI authorization')
  assert.equal('creatorCode' in savedCreation, false, 'Drafts never persist creator credentials')
  const legacyDraft = { ...savedCreation, need: savedCreation.storyIdea }
  delete legacyDraft.storyIdea
  delete legacyDraft.improvementGoal
  storage.set('muse-personal-creation-draft', JSON.stringify(legacyDraft))
  const beforeRestore = requests.length
  slots.length = 0; effects.length = 0
  await flush()
  assert.equal(requests.length, beforeRestore, 'Restoring a creation draft never calls AI')
  assert.equal(nodes().find(node => node.props['aria-label'] === 'Story language').props.value, 'ar-SA')
  assert.equal(nodes().find(node => node.props['aria-label'] === 'What story do you have in mind? (optional)').props.value, 'A changed fictional evening.',
    'Legacy drafts restore their combined prompt as the story idea')
  assert.equal(nodes().find(node => node.props['aria-label'] === 'What would you like to change or improve? (optional)').props.value, '',
    'Legacy drafts leave the new improvement goal empty')
  assert.equal(nodes().find(node => node.type === '../components/ExplicitConsent').props.checked, false, 'Restored drafts require fresh consent')
  assert.equal(nodes().find(node => node.type === '../components/RomanceOptions').props.confirmed, false, 'Restored romance requires fresh acknowledgment')
  nodes().find(node => node.type === '../components/RomanceOptions').props.onConfirm(true)
  assert.equal(visible()[0].props.disabled, false, 'Abandoning pending preparation restores editing')
  await click('Back')
  nodes().find(node => node.type === 'input' && node.props.type === 'checkbox').props.onChange({ target: { checked: false } })
  await flush()
  await click('Continue')
  nodes().find(node => node.type === '../components/ExplicitConsent').props.onChange(true)
  await flush()
  await click('Create story')
  assert.deepEqual(requests.at(-1).profileKeypoints, [], 'Users can exclude default memories before consenting to creation')
  await click('Discard draft')
  failureStatus = 429
  failureSnapshot = { status: 'failed', pending: false }
  await click('Create story')
  assert.equal(visible()[0].props.disabled, false, 'A confirmed failed opening unlocks creation without manual abandonment')
  assert.equal(storage.has('muse-personal-journey-preparation'), false, 'Failed opening removes only its preparation marker')
  assert.equal(JSON.parse(storage.get('muse-personal-creation-draft')).storyIdea, 'A changed fictional evening.',
    'Failed opening preserves the creation draft')
  assert.ok(!nodes().some(node => node.type === 'button' && label(node) === 'Discard draft'))
  const failedOpeningRequests = requests.length
  await flush()
  assert.equal(requests.length, failedOpeningRequests, 'A failed opening is never automatically recreated')
  storage.set('muse-personal-journey-preparation', JSON.stringify({ id: requests[0].id, capability: requests[0].capability }))
  slots.length = 0; effects.length = 0; timers.clear()
  await flush()
  assert.equal(storage.has('muse-personal-journey-preparation'), false,
    'Restoring an old failed opening also releases the preparation lock')
  assert.equal(visible()[0].props.disabled, false)
  failureSnapshot = undefined
  for (const status of [401, 404]) {
    failureStatus = status
    storage.set('muse-personal-journey-preparation', JSON.stringify({ id: requests[0].id, capability: requests[0].capability }))
    slots.length = 0; effects.length = 0; timers.clear()
    await flush()
    const unavailableRequests = requests.length
    await flush()
    assert.equal(requests.length, unavailableRequests, 'Unavailable preparation does not generate a new story')
    assert.equal(timers.size, 0, `HTTP ${status} stops automatic retry loops`)
    assert.ok(flatten(tree).some(node => typeof node === 'string' && node.includes('Could not restore this session')))
    assert.equal(storage.has('muse-personal-journey-preparation'), true, 'Account errors retain the recovery capability')
    await click('Discard draft')
    assert.equal(visible()[0].props.disabled, false)
  }
  failureStatus = 503
  loadedStory = {
    id: 'saved-story', title: 'A quiet door', description: 'A small beginning.', mood: 'curious',
    language: 'en-US', generation: 'ai', currentStep: 0, responses: [],
    scenes: [{ title: 'The Door', body: 'A light glows.', question: 'Will you step inside?', choices: ['Enter'] },
      { title: 'The Garden', body: 'A path opens.', question: 'Where next?', choices: ['Follow'] }]
  }
  interactionRecordingTarget = 'response'
  slots.length = 0
  effects.length = 0
  await flush()
  const savedNodeEnv = process.env.NODE_ENV
  process.env.NODE_ENV = 'production'
  await flush()
  assert.equal(nodes().find(node => node.type === '../components/ExplicitConsent').props.requireAccount, true,
    'Production personal-story consent is account-level')
  if (savedNodeEnv === undefined) delete process.env.NODE_ENV
  else process.env.NODE_ENV = savedNodeEnv
  await flush()
  const activeConsent = nodes().filter(node => node.type === '../components/ExplicitConsent')
  assert.equal(activeConsent.length, 1, 'An active story presents one AI consent prompt before responses')
  assert.equal(activeConsent[0].props.checked, false, 'A restored story requires fresh processing consent')
  assert.ok(nodes().some(node => node.type === 'p' && label(node).includes('Scene 1 of 2')),
    'Legacy stories show the current scene and total outside collapsed details')
  assert.ok(nodes().find(node => node.type === '../components/StoryModeControl').props.copy.experiencePrompt,
    'The read/listen prompt tells the player when a scene is ready')
  assert.ok(nodes().indexOf(activeConsent[0]) < nodes().findIndex(node => node.type === 'textarea' && node.props['aria-label'] === 'Your response'),
    'The AI disclosure is visible before the response input')
  const consentResponse = nodes().find(node => node.type === 'textarea' && node.props['aria-label'] === 'Your response')
  consentResponse.props.onChange({ target: { value: 'I step inside.' } })
  await flush()
  await click('Send response')
  assert.ok(nodes().some(node => node.props.role === 'alert' && label(node).includes('Sign in and enable Tellumia AI processing')),
    'Submitting without consent explains the block')
  activeConsent[0].props.onChange(true)
  await flush()
  assert.ok(!nodes().some(node => node.props.role === 'alert' && label(node).includes('Review the AI disclosure')),
    'Accepting the visible disclosure clears the blocking error immediately')
  nodes().find(node => node.type === 'textarea' && node.props['aria-label'] === 'Your response')
    .props.onChange({ target: { value: 'I step inside after consent.' } })
  await flush()
  assert.equal(nodes().find(node => node.type === '../components/ExplicitConsent').props.checked, true,
    'Editing response text does not make the story-wide consent prompt recur')
  assert.deepEqual(JSON.parse(storage.get('muse-personal-answer:saved-story')), { revision: 0, text: 'I step inside after consent.' })
  slots.length = 0; effects.length = 0
  await flush()
  assert.equal(nodes().find(node => node.props['aria-label'] === 'Your response').props.value, 'I step inside after consent.',
    'Unsent answers survive remount without being erased during hydration')
  const dictationButton = nodes().find(node => node.type === '../components/DictationButton')
  assert.ok(dictationButton)
  const stopsBefore = stopRecordingCalls
  const dictatesBefore = dictateCalls
  dictationButton.props.onStop()
  assert.equal(stopRecordingCalls, stopsBefore + 1, 'Stopping dictation explicitly ends the active recording')
  assert.equal(dictateCalls, dictatesBefore, 'Stop listening does not restart dictation')
  loadedStory = { ...loadedStory, language: 'ar-SA', journey: {
    capability: 'test-capability', revision: 0, maxTurns: 3, duration: 5, status: 'active', choiceMode: 'free'
  } }
  respondSuccessfully = true
  slots.length = 0
  effects.length = 0
  const beforeResume = requests.length
  await flush()
  assert.equal(requests[beforeResume].action, 'resume', 'Restored journeys automatically reconcile without a paid call')
  interfaceLocale = 'it-IT'
  await flush()
  const progressCopy = flatten(tree).filter(value => typeof value === 'string').join(' ')
  assert.ok(progressCopy.includes('tentativi usati') && progressCopy.includes('In corso'),
    'Progress counters and journey status follow the interface language')
  assert.ok(progressCopy.includes('Capitolo 1') && progressCopy.includes('Scena 1') && !progressCopy.includes('Scena 1 di 4'),
    'The unfolding chapter scene number is localized without promising a fixed total')
  assert.ok(nodes().some(node => node.props['aria-label'] === 'La tua risposta'),
    'Response controls follow the interface language after story progress')
  assert.ok(nodes().find(node => node.type === '../components/StoryModeControl').props.copy.listenDescription.includes('suoni ambientali'),
    'Listen mode explains that default ambience starts with playback')
  interfaceLocale = 'en-US'
  await flush()
  const activeMode = () => nodes().find(node => node.type === '../components/StoryModeControl')
  assert.equal(activeMode().props.mode, null)
  assert.ok(!nodes().some(node => node.type === '../components/ReadAlongText'), 'Active personal scenes do not mount the full narrative before a choice')
  activeMode().props.onChange('read')
  await flush()
  assert.ok(nodes().some(node => node.type === '../components/ReadAlongText' && node.props.text === 'A light glows.' && node.props.active === false))
  const beforeActiveListen = narrationCalls.length
  activeMode().props.onChange('listen')
  assert.equal(narrationCalls.length, beforeActiveListen + 1, 'Listen starts during the first click, preserving browser user activation')
  await flush()
  assert.equal(narrationCalls.length, beforeActiveListen + 1, 'Listen immediately starts the active personal scene')
  assert.deepEqual(narrationCalls.at(-1)[2], { autoPlay: true })
  assert.ok(nodes().some(node => node.type === '../components/ReadAlongText' && node.props.text === 'A light glows.' && node.props.active && node.props.position === -1), 'Loading narration never prints the full scene')
  assert.equal(selectedDictationLanguage, 'ar-SA', 'Dictation follows the saved story language')
  const responseField = () => nodes().find(node => node.props['aria-label'] === 'Your response')
  assert.equal(responseField().props.disabled, false)
  for (const name of ['Create a different story', 'Delete saved journey from server', 'Sync saved progress (no AI call)']) {
    assert.ok(!nodes().some(node => node.type === 'button' && label(node) === name), `${name} is absent from the reading view`)
  }
  assert.ok(!nodes().some(node => node.props.href === '/myself'), 'Reading view has no personal touches navigation')
  responseField().props.onFocus()
  responseField().props.onChange({ target: { value: 'I follow the path.' } })
  nodes().find(node => node.type === '../components/ExplicitConsent').props.onChange(true)
  await flush()
  assert.equal(find('button', 'Send response').props.disabled, false)
  await click('Send response')
  assert.equal(requests.at(-1).action, 'respond')
  assert.equal(requests.at(-1).text, 'I follow the path.')
  assert.equal(responseField().props.value, '', 'Successful continuation clears the submitted response')
  assert.equal(activeMode().props.mode, null, 'A new journey revision asks how to experience the next scene even when the scene index is unchanged')
  assert.equal(nodes().find(node => node.type === 'article' && node.props.ref).props.hidden, true, 'The next scene and answer controls stay hidden until Read or Listen is chosen')
  activeMode().props.onChange('read')
  await flush()
  assert.equal(nodes().find(node => node.type === 'article' && node.props.ref).props.hidden, false)
  responseField().props.onChange({ target: { value: 'An answer while syncing.' } })
  await flush()
  const beforeFocus = requests.length
  const stopsBeforeFocus = narrationStops
  browserEvents.get('focus')()
  await flush()
  assert.equal(requests.length, beforeFocus + 1, 'Returning to the tab syncs once without an automatic generation')
  assert.equal(requests.at(-1).action, 'resume')
  assert.equal(narrationStops, stopsBeforeFocus, 'Automatic progress checks do not stop narration')
  assert.equal(find('button', 'Send response').props.disabled, false, 'Returning to the tab does not strand the send button')
  let releaseResponse
  responseGate = new Promise(resolve => { releaseResponse = resolve })
  find('button', 'Send response').props.onClick()
  await flush()
  assert.equal(responseField().props.disabled, false, 'The draft remains editable during a request')
  responseField().props.onChange({ target: { value: 'A newer draft typed while waiting.' } })
  await flush()
  releaseResponse()
  await flush()
  responseGate = undefined
  assert.equal(responseField().props.value, 'A newer draft typed while waiting.', 'A completed response must not erase newer typing')
  respondSuccessfully = false
  await click('Send response')
  assert.equal(responseField().props.value, 'A newer draft typed while waiting.', 'A failed response keeps the answer')
  const responseFailure = nodes().find(node => node.props.role === 'alert' && label(node).includes('Synthetic generation failure'))
  assert.ok(responseFailure, 'A failed response is visible in the reading view')
  browserEvents.get('storage')()
  await flush()
  assert.equal(requests.at(-1).action, 'resume', 'Cross-tab changes trigger a safe progress check')
  assert.equal(responseField().props.disabled, false, 'A failed sync must not lock the editor')
  assert.equal(responseField().props.value, 'A newer draft typed while waiting.')
  assert.ok(nodes().some(node => node.props.role === 'alert' && label(node).includes('Synthetic generation failure')))
  assert.ok([...timers.values()].some(timer => timer.delay === 15000), 'Failed progress checks schedule automatic recovery')
  respondSuccessfully = true
  const beforeRecovery = requests.length
  const retry = [...timers.values()].find(timer => timer.delay === 15000)
  retry.callback()
  await flush()
  assert.equal(requests.length, beforeRecovery + 1)
  assert.equal(requests.at(-1).action, 'resume', 'Automatic recovery never retries paid story generation')
  assert.equal(responseField().props.value, 'A newer draft typed while waiting.')
  assert.ok(nodes().some(node => node.props.role === 'alert' && label(node).includes('Synthetic generation failure')),
    'Automatic reconciliation does not silently erase the failure message')
  assert.equal(find('button', 'Send response').props.disabled, false)
  assert.equal(timers.size, 0, 'Successful synchronization stops background retries')
  loadedStory = {
    ...loadedStory, currentStep: 1,
    scenes: [
      { title: 'The Door', body: 'A light glows.', question: '', choices: [] },
      { title: 'The Garden', body: 'A path opens.', question: '', choices: [] }
    ],
    journey: { ...loadedStory.journey, revision: 2, maxTurns: 3, status: 'active' }
  }
  slots.length = 0; effects.length = 0
  await flush()
  assert.ok(nodes().some(node => node.type === 'p' && label(node).includes('Scene 2') && !label(node).includes('of 4')),
    'Failed attempts do not leave a misleading fixed scene total')
  assert.ok(!nodes().some(node => node.props['aria-label'] === 'Chapter closing scene'),
    'The optional ending control stays hidden at Scene 2 even when an earlier failed attempt consumed a turn')
  assert.ok(responseField(), 'The final available turn keeps the response box available')
  assert.ok(find('button', 'Send response'), 'The player can use the last turn to respond')
  const beforeClosingStory = structuredClone(loadedStory)
  loadedStory = {
    ...loadedStory, currentStep: 2,
    scenes: [...loadedStory.scenes, { title: 'The path ahead', body: 'The garden opens.', question: 'Where next?', choices: [] }]
  }
  slots.length = 0; effects.length = 0
  await flush()
  assert.ok(nodes().some(node => node.type === 'p' && label(node).includes('Scene 3') && !label(node).includes('of 4')))
  assert.ok(nodes().some(node => node.props['aria-label'] === 'Chapter closing scene'),
    'The optional ending control becomes available at the last available scene')
  const lastAvailableScene = structuredClone(loadedStory)
  responseField().props.onChange({ target: { value: 'I answer on the final turn.' } })
  await flush()
  nodes().find(node => node.type === '../components/ExplicitConsent').props.onChange(true)
  await flush()
  assert.equal(find('button', 'Send response').props.disabled, false)
  const responseRequests = requests.length
  await click('Send response')
  assert.equal(requests.length, responseRequests + 1)
  assert.equal(requests.at(-1).action, 'respond', 'The final-turn response is sent as a normal story action')
  assert.equal(requests.at(-1).revision, 2)
  assert.equal(requests.at(-1).text, 'I answer on the final turn.')
  loadedStory = lastAvailableScene
  slots.length = 0; effects.length = 0
  await flush()
  const closingRequests = requests.length
  await click('Create closing scene')
  assert.equal(requests.length, closingRequests, 'Closing still requires the story AI consent')
  nodes().find(node => node.type === '../components/ExplicitConsent').props.onChange(true)
  await flush()
  const writeEnding = find('button', 'Create closing scene')
  writeEnding.props.onClick()
  writeEnding.props.onClick()
  await flush()
  const closingRequest = requests.findLast(body => body.action === 'conclude')
  assert.equal(closingRequest.revision, 2)
  assert.equal(closingRequest.text, undefined, 'No user writing is required to generate the ending')
  assert.equal(requests.filter(body => body.action === 'conclude').length, 1, 'Double-click cannot reserve two endings')
  assert.ok(nodes().some(node => node.type === 'h2' && label(node) === 'Chapter 1 · Complete'))
  assert.ok(!responseField(), 'The generated ending never asks for another response')
  assert.ok(!nodes().some(node => node.type === 'button' && label(node) === 'Create closing scene'))
  loadedStory = beforeClosingStory
  slots.length = 0; effects.length = 0
  await flush()
  const beforeDelete = requests.length
  confirmDeletion = false
  await click('Delete story')
  assert.equal(requests.length, beforeDelete, 'Cancelled deletion never calls the server')
  assert.equal(removals.length, 0)
  confirmDeletion = true
  await click('Delete story')
  assert.equal(requests.at(-1).action, 'delete')
  assert.equal(requests.at(-1).capability, 'test-capability')
  assert.equal(requests.at(-1).mode, 'journey')
  assert.equal(removals.length, 0, 'Server deletion failure retains the local story')
  assert.ok(nodes().some(node => node.props.role === 'alert' && label(node).includes('Deletion denied')))
  deletionSuccess = true
  removalFails = true
  await click('Delete story')
  assert.ok(nodes().some(node => node.props.role === 'alert' && label(node).includes('server story was deleted')))
  const afterServerDelete = requests.length
  removalFails = false
  await click('Delete story')
  assert.equal(requests.length, afterServerDelete, 'Local cleanup retry does not delete the server story again')
  assert.deepEqual(removals, [{ kind: 'personal', id: 'saved-story' }])
  assert.ok(nodes().some(node => node.props.role === 'status' && label(node) === 'Story deleted.'))
  assert.ok(!nodes().some(node => node.type === 'button' && label(node) === 'Delete story'))
  loadedStory = { ...loadedStory, journey: undefined }
  slots.length = 0; effects.length = 0
  await flush()
  const beforeLegacyDelete = requests.length
  await click('Delete story')
  assert.equal(requests.length, beforeLegacyDelete, 'Browser-only legacy stories delete without a server request')
  assert.equal(removals.length, 2)
  assert.equal(storage.has('muse-personal-answer:saved-story'), false, 'Deleting a story removes its unsent answer')
  loadedStory = { ...loadedStory, responses: ['Enter'], currentStep: 1 }
  slots.length = 0; effects.length = 0
  await flush()
  assert.ok(nodes().some(node => node.type === 'h2' && label(node) === 'Story completed'))
  assert.ok(!responseField(), 'A legacy AI final scene is complete without a meaningless extra answer')
  assert.ok(!nodes().some(node => node.type === 'button' && label(node) === 'Send response'))
  await click('Read again')
  const rereadPassages = nodes().filter(node => node.type === '../components/StoryPassage')
  assert.ok(rereadPassages.some(node => node.props.text === 'The Door'))
  assert.ok(rereadPassages.length > 0 && rereadPassages.every(node => node.props.mode === 'read'),
    'Read again immediately reveals all saved story scenes in read mode')
  assert.ok(!nodes().some(node => node.type === '../components/NarrationButton'),
    'Read again does not accidentally start audio')
  assert.ok(!nodes().some(node => node.type === '../components/StoryKeepsake'),
    'Completed stories no longer offer PDF keepsakes')
  assert.ok(!fs.readFileSync(path.join(root, 'src/pages/shared.tsx'), 'utf8').includes('StoryKeepsake'),
    'Shared stories no longer offer PDF keepsakes')
  loadedStory = { ...loadedStory, journey: {
    capability: 'parent-capability', revision: 3, maxTurns: 3, duration: 5, status: 'concluded', choiceMode: 'free'
  } }
  loadedStory.chapter = { number: 1, rootId: loadedStory.id }
  slots.length = 0; effects.length = 0
  await flush()
  assert.ok(nodes().some(node => node.type === 'h2' && label(node) === 'Chapter 1 · Complete'))
  assert.ok(nodes().some(node => node.type === 'p' && label(node).includes('Scene 2') && !label(node).includes('of 4')),
    'A concluded chapter with fewer saved scenes does not claim that more scenes remain')
  const parentStory = structuredClone(loadedStory)
  const beforeChapterForm = requests.length
  await click('Continue · Chapter 2')
  assert.equal(requests.length, beforeChapterForm, 'Opening the new-chapter form never spends an allowance')
  assert.equal(find('button', 'Start chapter').props.disabled, true)
  await click('Start chapter')
  assert.equal(requests.length, beforeChapterForm, 'Even an invoked disabled handler refuses generation without consent')
  const chapterConsent = () => nodes().find(node => node.type === '../components/ExplicitConsent' && label(node).includes('new chapter'))
  assert.ok(chapterConsent())
  chapterConsent().props.onChange(true)
  await flush()
  assert.equal(find('button', 'Start chapter').props.disabled, false)
  respondSuccessfully = false
  failureSnapshot = { status: 'failed', pending: false }
  await click('Start chapter')
  const failedChapterRequest = requests.findLast(body => body.action === 'continue')
  assert.ok(failedChapterRequest)
  assert.notEqual(failedChapterRequest.id, parentStory.id)
  assert.equal(failedChapterRequest.sourceId, parentStory.id)
  assert.equal(failedChapterRequest.sourceCapability, parentStory.journey.capability)
  assert.equal(failedChapterRequest.duration, 5)
  assert.equal(failedChapterRequest.consentVersion, consentVersion)
  assert.equal(storage.has('muse-personal-journey-preparation'), false, 'Durable failure releases the pending child, not the parent')
  assert.deepEqual(loadedStory, parentStory, 'Failed child creation preserves the completed parent')
  assert.ok(nodes().some(node => node.type === 'h1' && label(node) === parentStory.title))
  const afterChapterFailure = requests.length
  await flush()
  assert.equal(requests.length, afterChapterFailure, 'Failed chapter is not automatically regenerated')
  chapterResponse = { status: 'done', snapshot: { status: 'active', pending: false }, story: {
    ...parentStory, id: 'next-chapter', title: 'Beyond the garden', responses: [], currentStep: 0,
    chapter: { number: 2, rootId: parentStory.id, parentId: parentStory.id, parentTitle: parentStory.title },
    journey: { ...parentStory.journey, capability: 'child-capability', revision: 0, status: 'active' }
  } }
  respondSuccessfully = true
  failureSnapshot = undefined
  const confirmChapter = find('button', 'Start chapter')
  confirmChapter.props.onClick()
  confirmChapter.props.onClick()
  await flush()
  assert.equal(requests.filter(body => body.action === 'continue').length, 2, 'Double-click confirmation reserves only one new attempt')
  assert.ok(nodes().some(node => node.type === 'h1' && label(node) === 'Beyond the garden'))
  assert.ok(nodes().some(node => node.type === 'button' && label(node) === 'Previous chapter'))
  assert.equal(storage.has('muse-personal-journey-preparation'), false, 'Successful child creation clears preparation')
  assert.equal(nodes().find(node => node.type === '../components/ExplicitConsent').props.checked, true, 'Confirmation covers the new chapter responses')
  recapEntries = [{ kind: 'personal', id: parentStory.id, updatedAt: parentStory.createdAt, story: parentStory }]
  const beforeRecap = requests.length
  await click('Show story recap')
  const recapText = label(tree)
  assert.ok(recapText.includes('Previously in this story'), recapText)
  assert.ok(recapText.includes(parentStory.title) && recapText.includes('Beyond the garden'),
    'Optional local recap includes the previous and current chapter')
  assert.equal(requests.length, beforeRecap, 'Showing a recap does not call an AI provider')
  await click('Hide story recap')
  loadedStory = parentStory
  chapterResponse = undefined
  loadedStory = { ...parentStory, journey: { ...parentStory.journey, revision: 3, status: 'exhausted' } }
  browser.location = { search: '' }
  slots.length = 0; effects.length = 0
  await flush()
  const recoveryPermission = () => nodes().find(node => node.type === '../components/ExplicitConsent' && label(node).includes('write its ending'))
  assert.ok(recoveryPermission(), 'Exhausted chapters offer ending-specific processing consent')
  await click('Read again')
  activeMode().props.onChange('listen')
  await flush()
  assert.ok(nodes().filter(node => node.type === '../components/NarrationButton').every(node => !node.props.context?.ending),
    'Rereading an exhausted unfinished chapter does not mark its last saved scene as an ending')
  assert.equal(find('button', 'Retry closing scene').props.disabled, true)
  const beforeEndingRecovery = requests.length
  await click('Retry closing scene')
  assert.equal(requests.length, beforeEndingRecovery, 'No ending recovery without explicit consent')
  interfaceLocale = 'it-IT'
  await flush()
  assert.ok(find('button', 'Riprova la scena finale'))
  assert.ok(nodes().some(node => node.type === '../components/ExplicitConsent' && label(node).includes('scrivere il finale')))
  interfaceLocale = 'en-US'
  await flush()
  recoveryPermission().props.onChange(true)
  await flush()
  await click('Retry closing scene')
  assert.equal(requests.at(-1).action, 'conclude')
  assert.equal(requests.at(-1).revision, 3)
  assert.equal(loadedStory.journey.revision, 4)
  assert.ok(find('button', 'Continue · Chapter 2'), 'Saved recovered endings expose the usual next-chapter action')
  loadedStory = { ...parentStory, journey: { ...parentStory.journey, revision: 5, status: 'exhausted' } }
  slots.length = 0; effects.length = 0
  await flush()
  assert.ok(!nodes().some(node => node.type === 'button' && label(node) === 'Retry closing scene'))
  assert.ok(nodes().some(node => node.type === 'p' && label(node).includes('Extra ending attempts are used')))
  loadedStory = parentStory
  loadedStory = { ...loadedStory, responses: [], currentStep: 0 }
  browser.location = { search: '?read=1' }
  slots.length = 0; effects.length = 0
  const beforeArchiveReading = requests.length
  await flush()
  assert.equal(requests.length, beforeArchiveReading + 1, 'An archived account chapter performs only a safe progress restore')
  assert.equal(requests.at(-1).action, 'resume')
  assert.ok(nodes().some(node => node.props['aria-label'] === 'Archived story'))
  assert.ok(nodes().some(node => node.type === '../components/StoryPassage' && node.props.text === 'The Garden'), 'Archive includes every saved scene')
  const modeControl = nodes().find(node => node.type === '../components/StoryModeControl')
  assert.equal(modeControl.props.mode, null, 'Scenes wait for Read or Listen instead of revealing the story by default')
  assert.ok(nodes().filter(node => node.type === '../components/StoryPassage').every(node => node.props.mode === null))
  assert.ok(!nodes().some(node => node.type === '../components/NarrationControls'), 'Read mode has no audio settings')
  const beforeArchiveListen = narrationCalls.length
  modeControl.props.onChange('listen')
  await flush()
  assert.equal(narrationCalls.length, beforeArchiveListen + 1, 'Listen starts narration directly with no second scene button')
  assert.ok(narrationCalls.at(-1)[0].startsWith('The Door. A light glows.'))
  assert.deepEqual(narrationCalls.at(-1)[2], { autoPlay: true })
  assert.ok(nodes().some(node => node.type === '../components/NarrationControls'), 'Listen mode exposes audio settings')
  assert.equal(requests.length, beforeArchiveReading + 1, 'Changing experience never generates story text or audio')
  nodes().find(node => node.type === '../components/StoryModeControl').props.onChange('read')
  await flush()
  assert.ok(nodes().filter(node => node.type === '../components/StoryPassage').every(node => node.props.mode === 'read'), 'Read explicitly reveals saved scenes')
  assert.ok(!nodes().some(node => node.props['aria-label'] === 'Your response'), 'Archive hides unfinished-story response controls')
  assert.ok(!nodes().some(node => node.type === '../components/ExplicitConsent'), 'Archive never offers story-generation consent')
  assert.ok(!nodes().some(node => node.type === 'button' && label(node) === 'Continue with a new chapter'), 'Even a completed chapter is read-only inside Archive')
  assert.ok(nodes().some(node => node.props.href === '/my-stories'), 'Archive reading points continuation back to My stories')
  cloudProvider = 'google'
  cloudConsent = false
  await flush()
  const beforeCloudListen = narrationCalls.length
  nodes().find(node => node.type === '../components/StoryModeControl').props.onChange('listen')
  await flush()
  assert.equal(narrationCalls.length, beforeCloudListen, 'Selecting Listen cannot silently consent to paid narration')
  const deviceVoice = nodes().find(node => node.type === 'button' && label(node) === 'Use device voice · free')
  assert.ok(deviceVoice, 'Cloud-consent gate offers a free device voice without requiring account settings')
  const beforeDeviceClick = narrationCalls.length
  deviceVoice.props.onClick()
  assert.equal(narrationCalls.length, beforeDeviceClick + 1, 'Device voice starts in the click gesture rather than in a later effect')
  await flush()
  assert.equal(cloudProvider, 'browser')
  assert.equal(narrationCalls.length, beforeCloudListen + 1, 'Choosing device voice starts the pending scene narration')
  assert.ok(narrationCalls.at(-1)[0].startsWith('The Door. A light glows.'))
  assert.deepEqual(narrationCalls.at(-1)[2], { deviceOnly: true, autoPlay: true })
  nodes().find(node => node.type === '../components/StoryModeControl').props.onChange('read')
  await flush()
  cloudProvider = 'google'
  cloudConsent = false
  await flush()
  const beforeCloudPermissionListen = narrationCalls.length
  nodes().find(node => node.type === '../components/StoryModeControl').props.onChange('listen')
  await flush()
  assert.equal(narrationCalls.length, beforeCloudPermissionListen, 'Cloud narration still waits for explicit permission')
  const cloudPermission = nodes().find(node => node.type === '../components/ExplicitConsent')
  assert.ok(cloudPermission && cloudPermission.props.checked === false)
  cloudPermission.props.onChange(true)
  await flush()
  assert.equal(narrationCalls.length, beforeCloudPermissionListen + 1, 'Giving the required cloud permission completes the pending Listen action without another Play click')
  assert.deepEqual(narrationCalls.at(-1)[2], { autoPlay: true })
  nodes().find(node => node.type === '../components/StoryModeControl').props.onChange('read')
  await flush()
  browser.location = { search: '?new=1' }
  slots.length = 0; effects.length = 0
  const beforeNewStory = requests.length
  await flush()
  assert.equal(requests.length, beforeNewStory, 'Explicit new-story navigation never generates or deletes an existing story')
  assert.equal(visible().length, 1, 'Create a story opens creation even when another saved story exists')
  storage.set('muse-personal-creation-draft', '{broken')
  slots.length = 0; effects.length = 0
  await flush()
  assert.equal(storage.get('muse-personal-creation-draft'), '{broken', 'Unreadable drafts are retained, not silently overwritten')
  assert.ok(nodes().some(node => node.props.role === 'alert' && label(node).includes('saved draft could not be read')))
  const preferences = plain('src/lib/storyPreferences.ts', browser)
  assert.throws(() => preferences.saveStoryPreferences({ language: 'bad', duration: 10 }))
  assert.throws(() => preferences.saveStoryPreferences({ language: 'en-US', duration: '10' }))
  preferences.saveStoryPreferences({ language: 'zh-CN', duration: 20 })
  assert.deepEqual(preferences.loadStoryPreferences(), { language: 'zh-CN', duration: 20 })
  const drafts = plain('src/lib/browserDrafts.ts', browser)
  const originalWriter = browser.localStorage.setItem
  browser.localStorage.setItem = () => { throw new Error('Storage blocked') }
  assert.throws(() => drafts.writeDraft('synthetic', {}), /Storage blocked/, 'Storage failures propagate instead of reporting success')
  storage.delete('muse-personal-creation-draft')
  slots.length = 0; effects.length = 0
  await flush()
  assert.ok(nodes().some(node => node.props.role === 'alert' && label(node).includes('could not be saved')),
    'Blocked draft persistence is surfaced in the interface')
  assert.ok(!nodes().some(node => node.props.role === 'status' && label(node) === 'Draft saved in this browser.'))
  browser.localStorage.setItem = originalWriter
  console.log('PASS personal wizard preserves fields, presents one story-wide consent prompt, and explicitly stops dictation')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
