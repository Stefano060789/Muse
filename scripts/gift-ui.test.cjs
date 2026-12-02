const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const root = path.resolve(__dirname, '..')
function source(relative) {
  return ts.transpileModule(fs.readFileSync(path.join(root, relative), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }
  }).outputText
}
function plainModule(relative, dependencies = {}) {
  const result = { exports: {} }
  new Function('module', 'exports', 'require', source(relative))(
    result, result.exports,
    id => Object.prototype.hasOwnProperty.call(dependencies, id)
      ? dependencies[id]
      : id.startsWith('.') ? plainModule(path.join(path.dirname(relative), id + '.ts')) : require(id)
  )
  return result.exports
}
const gifts = plainModule('src/lib/storyGift.ts')
const language = plainModule('src/lib/storyLanguage.ts')
const romance = plainModule('src/lib/storyRomance.ts')
const creationCopy = plainModule('src/lib/sharedCreationCopy.ts')
const freeform = plainModule('src/lib/freeformStory.ts', {
  './sharedStory': {
    SharedStoryError: class SharedStoryError extends Error {
      constructor(message, status = 400) { super(message); this.status = status }
    },
    normalizeSharedAnswer: answer => answer.toLowerCase().replace(new RegExp('[^\\p{L}\\p{N}]+', 'gu'), ' ').trim()
  }
})
function mountPreSendCheck(initialProps) {
  let cursor = 0, tree, props = initialProps
  const slots = [], pending = [], readiness = []
  const onReady = value => readiness.push(value)
  const jsx = (type, props) => ({ type, props: props || {} })
  const react = {
    useState(initial) {
      const index = cursor++
      if (!(index in slots)) slots[index] = typeof initial === 'function' ? initial() : initial
      return [slots[index], value => { slots[index] = typeof value === 'function' ? value(slots[index]) : value }]
    },
    useEffect(effect, deps) {
      const index = cursor++, previous = slots[index]
      if (!previous || !deps || deps.some((value, i) => value !== previous.deps?.[i])) pending.push(() => {
        previous?.cleanup?.()
        slots[index].cleanup = effect()
      })
      slots[index] = { deps, cleanup: previous?.cleanup }
    }
  }
  const component = { exports: {} }
  new Function('module', 'exports', 'require', source('src/components/PreSendCheck.tsx'))(
    component, component.exports, id => {
      if (id === 'react') return react
      if (id === 'react/jsx-runtime') return { jsx, jsxs: jsx }
      if (id.endsWith('/storyRomance')) return romance
      if (id.endsWith('/registrationCopy')) return plainModule('src/lib/registrationCopy.ts')
      if (id.endsWith('/storyRetention')) return plainModule('src/lib/storyRetention.ts')
      throw new Error('Unexpected PreSendCheck dependency ' + id)
    }
  )
  const render = () => { cursor = 0; tree = component.exports.default({ ...props, onReady }); return tree }
  const flush = () => {
    for (let i = 0; i < 3; i++) {
      render()
      for (const effect of pending.splice(0)) effect()
    }
    render()
  }
  const nodes = () => flatten(tree).filter(value => value && typeof value === 'object')
  const button = text => nodes().find(node => node.type === 'button' && label(node) === text)
  const click = text => { const target = button(text); assert.ok(target, 'Missing PreSendCheck button: ' + text); target.props.onClick(); flush() }
  flush()
  return {
    nodes, readiness, click,
    setProps(value) { props = value; flush() }
  }
}
function flatten(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return []
  if (Array.isArray(node)) return node.flatMap(flatten)
  if (typeof node !== 'object') return [node]
  return [node, ...flatten(node.props?.children)]
}
function label(node) { return flatten(node.props?.children).filter(value => typeof value === 'string' || typeof value === 'number').join('') }
async function mount(hash, player = null, owner = null, failures = {}, values = new Map()) {
  let cursor = 0, tree, requestCount = 0
  const slots = [], pending = [], requests = [], timers = [], timerDelays = [], activeTimers = new Set(), savedStories = []
  const listeners = new Map()
  const jsx = (type, props) => ({ type, props: props || {} })
  const react = {
    useState(initial) {
      const index = cursor++
      if (!(index in slots)) slots[index] = typeof initial === 'function' ? initial() : initial
      return [slots[index], value => { slots[index] = typeof value === 'function' ? value(slots[index]) : value }]
    },
    useRef(initial) { const index = cursor++; return slots[index] ||= { current: initial } },
    useCallback(callback) { cursor++; return callback },
    useEffect(effect, deps) {
      const index = cursor++, previous = slots[index]
      if (!previous || !deps || deps.some((value, i) => value !== previous.deps?.[i])) pending.push(() => {
        previous?.cleanup?.()
        slots[index].cleanup = effect()
      })
      slots[index] = { deps, cleanup: previous?.cleanup }
    }
  }
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) }
  const browser = {
    location: { origin: 'https://muse.example', search: '', hash }, localStorage: storage,
    crypto: require('node:crypto').webcrypto,
    addEventListener(name, listener) { listeners.set(name, listener) },
    removeEventListener(name, listener) { if (listeners.get(name) === listener) listeners.delete(name) },
    history: { replaceState(_a, _b, url) { browser.location.hash = url.includes('#') ? '#' + url.split('#')[1] : '' } },
    setTimeout(callback, delay) {
      const id = timers.length + 1
      timers.push(() => { activeTimers.delete(id); callback() })
      timerDelays.push(delay)
      activeTimers.add(id)
      return id
    },
    clearTimeout(id) { activeTimers.delete(id) }, scrollTo() {}, confirm() { return true }
  }
  let narrationStops = 0
  const narrationCalls = []
  let narrationConfiguration
  const narrator = {
    provider: 'browser', cloudConsent: false,
    stop() { narrationStops++ }, speak(...args) { narrationCalls.push(args); return Promise.resolve() },
    startAmbientFor() {}, pauseAmbient() {}, stopAmbient() {}, error: '', preferences: {}, immersive: { voiceVolume: 0.9 }
  }
  let dictationLanguage
  const customRequire = id => {
    if (id === 'react') return react
    if (id === 'react/jsx-runtime') return { jsx, jsxs: jsx, Fragment: 'fragment' }
    if (id === 'next/head' || id === 'next/link' || id.startsWith('../components/')) return { __esModule: true, default: id }
    if (id.endsWith('/storyGift')) return {
      ...gifts, loadGiftDraft: () => gifts.loadGiftDraft(storage),
      saveGiftDraft: draft => gifts.saveGiftDraft(draft, storage), removeGiftDraft: () => gifts.removeGiftDraft(storage)
    }
    if (id.endsWith('/browserDrafts')) return {
      readDraft(key, validate) {
        const raw = storage.getItem(key)
        if (raw === null) return null
        let value
        try { value = JSON.parse(raw) } catch { throw new Error('A saved draft could not be read. It has not been overwritten.') }
        if (!validate(value)) throw new Error('A saved draft has an unsupported format. It has not been overwritten.')
        return value
      },
      writeDraft(key, value) { storage.setItem(key, JSON.stringify(value)) },
      removeDraft(key) { storage.removeItem(key) }
    }
    if (id.endsWith('/storyPreferences')) return {
      loadStoryPreferences() {
        const raw = storage.getItem('muse-preferences')
        if (raw === null) return { language: 'en-US', duration: 10 }
        const value = JSON.parse(raw)
        if (!language.STORY_LANGUAGES.some(option => option.code === value?.language) ||
            ![5, 10, 15, 20].includes(value?.duration)) throw new Error('Saved story settings are invalid.')
        return value
      },
      saveStoryPreferences(value) {
        if (!language.STORY_LANGUAGES.some(option => option.code === value.language) ||
            ![5, 10, 15, 20].includes(value.duration)) throw new Error('Choose a supported language and story duration.')
        storage.setItem('muse-preferences', JSON.stringify(value))
      }
    }
    if (id.endsWith('/sharedStory')) return { SHARED_STORY_DURATIONS: [5, 10, 15, 20] }
    if (id.endsWith('/freeformStory')) return freeform
    if (id.endsWith('/storyLanguage')) return plainModule('src/lib/storyLanguage.ts')
    if (id.endsWith('/sharedCreationCopy')) return plainModule('src/lib/sharedCreationCopy.ts')
    if (id.endsWith('/interfacePages')) return plainModule('src/lib/interfacePages.ts')
    if (id.endsWith('/interfaceFlow')) return plainModule('src/lib/interfaceFlow.ts')
    if (id.endsWith('/interfaceLanguage')) return { useInterfaceLanguage: () => 'en-US' }
    if (id.endsWith('/profilePreferences')) return { loadProfileDisplayName: () => '' }
    if (id.endsWith('/togetherStory')) return plainModule('src/lib/togetherStory.ts')
    if (id.endsWith('/storyRomance')) return romance
    if (id.endsWith('/registrationCopy')) return plainModule('src/lib/registrationCopy.ts')
    if (id.endsWith('/storyRetention')) return plainModule('src/lib/storyRetention.ts')
    if (id.endsWith('/sharedStorySharing')) return {
      recipientShareDetails: (origin, token) => token ? {
        url: `${origin}/shared#play=${token}`, text: 'A story for you', localOnly: false, whatsappUrl: 'https://wa.me/'
      } : null,
      sharedStoryPreviewText: () => 'Public scenes only'
    }
    if (id.endsWith('/sharedStoryTranslation')) return { parseSharedStoryTranslation: value => value }
    if (id.endsWith('/storyLibrary')) return { loadStoryLibrary: () => ({ library: { entries: [] }, error: null }), latestCreatorStory: () => null, saveLibraryCreatorStory(story) {
      if (failures.library) throw new Error('Browser library is full')
      savedStories.push(story)
    } }
    if (id.endsWith('/useStoryInteraction')) return { useStoryInteraction: (_before, language) => {
      dictationLanguage = language
      return { stopRecording() {}, cancelRecording() {}, recordingTarget: null, error: '' }
    } }
    if (id.endsWith('/useNarration')) return { useNarration: (...args) => { narrationConfiguration = args; return narrator } }
    if (id.endsWith('/useAccountPermissions')) return { useAccountPermissions: () => failures.permissions ?? ({ managed: false, ready: true }) }
    if (id.endsWith('/legalContact')) return { hasExplicitConsent: value => value === true, MUSE_AI_CONSENT_VERSION: 'test' }
    if (id.endsWith('/sharedStoryMedia')) return { formatMediaSize: () => '5 MB', SHARED_MEDIA_ATTEMPTS_PER_STORY: 6, validateVoiceBytes: () => ({ durationSeconds: 1 }) }
    if (id.endsWith('/sharedStoryGift')) return { validateVoiceBytes: () => ({ durationSeconds: 1 }) }
    if (id.endsWith('/sharedStoryHelpCopy')) return plainModule('src/lib/sharedStoryHelpCopy.ts')
    if (id.endsWith('/accountClient')) return { accountFetch: fetchMock, accountAuthorization: async () => null }
    throw new Error('Unexpected UI dependency ' + id)
  }
  const fetchMock = async (_url, options) => {
    const request = JSON.parse(options.body)
    requests.push(request)
    if (request.action === 'create' && failures.create) return { ok: false, json: async () => ({ error: 'Test preparation unavailable' }) }
    if (request.action === 'open' && player?.romance && request.romanceConfirmed !== true) {
      return { ok: true, json: async () => ({ romanceNotice: { romance: player.romance, language: player.language } }) }
    }
    if (request.action === 'open' && failures.invalidSavedSession && failures.invalidSavedSession === request.sessionToken) {
      return { ok: false, json: async () => ({ error: 'Player session is invalid. Reopen the story link.' }) }
    }
    if (request.action === 'open' && failures.open) return { ok: false, json: async () => ({ error: 'Progress temporarily unavailable' }) }
    if (request.action === 'studio-status' || request.action === 'studio-generate') return { ok: true, json: async () => ({ studio: {
      available: true, reason: null, scenes: request.action === 'studio-generate' ? [{ sceneIndex: request.sceneIndex, status: 'ready' }] : []
    } }) }
    if (request.action === 'studio-audio') return { ok: true, blob: async () => new Blob(['synthetic audio'], { type: 'audio/mpeg' }) }
    if (request.action === 'reply') {
      requestCount++
      return { ok: requestCount > 1, json: async () => requestCount > 1 ? { sent: true } : { error: 'Test reply failure' } }
    }
    if (request.action === 'manage') return { ok: true, json: async () => ({ ...owner, voice: { mime: 'audio/wav', size: 32044 }, replies: [{ message: 'A voluntary thanks', createdAt: '2026-10-15T00:00:00.000Z' }], media: null }) }
    if (request.action === 'follow-up') {
      owner = { ...owner, ownerToken: 'follow-up-owner-token', playToken: 'follow-up-play-token',
        brief: { ...owner.brief, setting: request.direction, goal: request.goal, solution: request.solution, message: request.message },
        content: { ...owner.content, title: 'The Follow-up Story' } }
      return { ok: true, json: async () => ({ ...owner, media: null, mediaRequired: false, voice: null }) }
    }
    if (request.action === 'title') {
      if (failures.title) return { ok: false, json: async () => ({ error: 'Test title save failure' }) }
      owner.content = { ...owner.content, title: request.title }
      return { ok: true, json: async () => ({ content: owner.content }) }
    }
    if (request.action === 'progress') return { ok: true, json: async () => ({ progress: { opened: 2, inProgress: 1, solved: 1, skipped: 0, furthestScene: 0 } }) }
    if (request.action === 'voice-start') return { ok: true, json: async () => ({ uploadId: 'test-upload', upload: { method: 'PUT', url: '/api/upload', headers: {} } }) }
    if (request.action === 'voice-finish') return { ok: true, json: async () => ({ voice: { mime: 'audio/wav', size: 32044 } }) }
    return { ok: true, json: async () => ({ player, sessionToken: 'c'.repeat(64) }) }
  }
  const result = { exports: {} }
  class UploadRequest {
    constructor() { this.upload = {}; this.status = 200 }
    open() {}
    setRequestHeader() {}
    send() { this.onload() }
  }
  new Function('module', 'exports', 'require', 'window', 'navigator', 'fetch', 'process', 'XMLHttpRequest', source('src/pages/shared.tsx'))(
    result, result.exports, customRequire, browser, {}, fetchMock, { env: { NEXT_PUBLIC_MUSE_CREATOR_LOCKED: 'false' } }, UploadRequest
  )
  const render = () => { cursor = 0; tree = result.exports.default(); return tree }
  const flush = async () => {
    for (let i = 0; i < 4; i++) {
      render()
      const effects = pending.splice(0)
      for (const effect of effects) effect()
      await new Promise(resolve => setImmediate(resolve))
    }
    render()
  }
  const nodes = () => flatten(tree).filter(value => value && typeof value === 'object')
  const button = text => { const node = nodes().find(node => node.type === 'button' && label(node) === text); assert.ok(node, 'Missing button: ' + text); return node }
  const field = id => { const node = nodes().find(node => node.props.id === id); assert.ok(node, 'Missing field: ' + id); return node }
  const click = async text => { button(text).props.onClick(); await flush() }
  await flush()
  return { flush, render, nodes, button, field, click, values, timers, timerDelays, activeTimers, requests, savedStories, browser, narrationCalls,
    narrationConfiguration: () => narrationConfiguration, narrator,
    dispatch(name) { listeners.get(name)?.() },
    dictationLanguage: () => dictationLanguage, narrationStops: () => narrationStops,
    unmount: () => slots.forEach(slot => slot?.cleanup?.()) }
}
async function main() {
  assert.deepEqual(freeform.parseSuggestedChoices(['Open the door', 'Follow the stars', 'Ask the keeper']),
    ['Open the door', 'Follow the stars', 'Ask the keeper'])
  assert.throws(() => freeform.parseSuggestedChoices(['Only one']), /3 to 5 distinct choices/)
  assert.throws(() => freeform.parseSuggestedChoices(['Open the door', 'Open the door', 'Ask the keeper']), /3 to 5 distinct choices/)
  const expectedCompleteLabels = {
    'en-US': 'Story complete',
    'it-IT': 'Storia completata',
    'es-ES': 'Historia completada',
    'zh-CN': '故事已完成',
    'hi-IN': 'कहानी पूरी हुई',
    'uk-UA': 'Історію завершено',
    'ar-SA': 'اكتملت القصة'
  }
  for (const [locale, expected] of Object.entries(expectedCompleteLabels)) {
    assert.equal(creationCopy.sharedCreationCopy(locale).completed, expected,
      `${locale} has localized story-completion copy`)
  }
  const sharedPage = fs.readFileSync(path.join(root, 'src', 'pages', 'shared.tsx'), 'utf8')
  assert.ok(sharedPage.includes('pendingRecipientSceneKey.current'))
  assert.ok(sharedPage.includes("window.matchMedia('(prefers-reduced-motion: reduce)')"))
  assert.ok(sharedPage.includes("recipientSceneArticle.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' })"))
  assert.ok(sharedPage.includes("recipientSceneHeading.focus({ preventScroll: true })"))
  const wizard = await mount('#new')
  assert.equal(wizard.requests.length, 0, 'Opening the creator never prepares a story')
  assert.ok(!wizard.nodes().some(node => node.props['aria-label'] === 'Five minutes together'),
    'The creator uses the single three-step wizard instead of the removed quick-together form')
  assert.equal(wizard.nodes().filter(node => node.type === 'ol' && node.props['aria-label'] === 'Story creation steps').length, 1)
  const creationProgress = wizard.nodes().find(node => node.type === 'ol' && node.props['aria-label'] === 'Story creation steps')
  assert.equal(flatten(creationProgress).filter(node => node?.type === 'li' && node.props['aria-current'] === 'step').length, 1)
  assert.ok(wizard.nodes().some(node => node.props['aria-live'] === 'polite' && node.props.className === 'muse-visually-hidden'),
    'Step changes remain announced without repeating the visible progress')
  let participantRadios = wizard.nodes().filter(node => node.type === 'input' && node.props.name === 'story-participants')
  assert.deepEqual(participantRadios.map(radio => radio.props.value), ['recipient', 'together'])
  const participantsStep = wizard.nodes().find(node => node.type === 'fieldset' && !node.props.hidden && !node.props['aria-label'])
  assert.ok(!flatten(participantsStep).some(node => node?.type === 'input' &&
    ['story-interaction', 'story-turn-taking', 'story-cooperative'].includes(node.props.name)),
    'Participant selection does not expose forced interaction or turn-taking controls')
  wizard.field('brief-creatorName').props.onChange({ target: { value: 'Alex' } })
  await wizard.flush()
  participantRadios[1].props.onChange()
  await wizard.flush()
  assert.equal(gifts.loadGiftDraft(wizard.browser.localStorage).brief.participants, 'together')
  assert.equal(gifts.loadGiftDraft(wizard.browser.localStorage).brief.adventure, undefined,
    'Choosing together does not silently create a cooperative adventure')
  participantRadios = wizard.nodes().filter(node => node.type === 'input' && node.props.name === 'story-participants')
  participantRadios[0].props.onChange()
  await wizard.flush()
  assert.equal(gifts.loadGiftDraft(wizard.browser.localStorage).brief.participants, 'recipient')
  await wizard.click('Continue')
  let visibleStep = wizard.nodes().find(node => node.type === 'fieldset' && !node.props.hidden && !node.props['aria-label'])
  assert.ok(flatten(visibleStep).some(node => node?.props?.id === 'brief-narration'),
    'Narrative style is available in step 2')
  assert.ok(!flatten(visibleStep).some(node => ['brief-solution', 'brief-assistanceHints'].includes(node?.props?.id)),
    'The final answer and its optional hints are not shown in step 2')
  const difficulty = wizard.field('puzzle-difficulty')
  assert.deepEqual(flatten(difficulty).filter(node => node?.type === 'option').map(option => option.props.value),
    ['gentle', 'easy', 'balanced', 'challenging', 'expert'])
  for (const value of ['gentle', 'easy', 'balanced', 'challenging', 'expert']) {
    difficulty.props.onChange({ target: { value } })
    await wizard.flush()
    assert.equal(gifts.loadGiftDraft(wizard.browser.localStorage).brief.puzzleDifficulty, value,
      `${value} difficulty is persisted`)
  }
  wizard.field('brief-narration').props.onChange({ target: { value: 'Lyrical and warm' } })
  await wizard.flush()
  assert.equal(gifts.loadGiftDraft(wizard.browser.localStorage).brief.narration, 'Lyrical and warm')
  await wizard.click('Continue')
  visibleStep = wizard.nodes().find(node => node.type === 'fieldset' && !node.props.hidden && !node.props['aria-label'])
  assert.ok(flatten(visibleStep).some(node => node?.props?.id === 'brief-solution'),
    'The final-answer field is in step 3')
  assert.ok(flatten(visibleStep).some(node => node?.props?.id === 'brief-assistanceHints'),
    'Optional final-answer hints are in step 3')
  wizard.field('brief-solution').props.onChange({ target: { value: 'The silver key' } })
  await wizard.flush()
  wizard.field('brief-assistanceHints').props.onChange({ target: { value: ['Check the old map', 'Look beneath the bridge'].join('\n') } })
  await wizard.flush()
  let savedCreationDraft = gifts.loadGiftDraft(wizard.browser.localStorage)
  assert.equal(savedCreationDraft.brief.solution, 'The silver key')
  assert.equal(savedCreationDraft.assistanceHintsText, ['Check the old map', 'Look beneath the bridge'].join('\n'))
  const endingModes = wizard.nodes().filter(node => node.type === 'input' && node.props.name === 'ending-mode')
  assert.deepEqual(endingModes.map(radio => radio.props.value), ['answer', 'choice', 'automatic'])
  endingModes.find(radio => radio.props.value === 'choice').props.onChange()
  await wizard.flush()
  wizard.field('ending-choices').props.onChange({ target: { value: ['Open the door', 'Follow the stars', 'Ask the keeper'].join('\n') } })
  await wizard.flush()
  savedCreationDraft = gifts.loadGiftDraft(wizard.browser.localStorage)
  assert.equal(savedCreationDraft.brief.endingMode, 'choice')
  assert.deepEqual(savedCreationDraft.brief.endingChoices, ['Open the door', 'Follow the stars', 'Ask the keeper'])
  wizard.nodes().filter(node => node.type === 'input' && node.props.name === 'ending-mode')
    .find(radio => radio.props.value === 'automatic').props.onChange()
  await wizard.flush()
  assert.equal(gifts.loadGiftDraft(wizard.browser.localStorage).brief.endingMode, 'automatic')
  wizard.nodes().filter(node => node.type === 'input' && node.props.name === 'ending-mode')
    .find(radio => radio.props.value === 'answer').props.onChange()
  await wizard.flush()
  savedCreationDraft = gifts.loadGiftDraft(wizard.browser.localStorage)
  assert.equal(savedCreationDraft.brief.endingMode, 'answer')
  assert.deepEqual(savedCreationDraft.brief.endingChoices, ['Open the door', 'Follow the stars', 'Ask the keeper'],
    'Switching ending modes preserves the saved choice text')
  assert.equal(savedCreationDraft.assistanceHintsText, ['Check the old map', 'Look beneath the bridge'].join('\n'))
  for (const [index, endingMode] of ['answer', 'choice', 'automatic'].entries()) {
    const puzzleDifficulty = index % 2 === 0 ? 'easy' : 'expert'
    const participants = index % 2 === 0 ? 'recipient' : 'together'
    const endingChoices = endingMode === 'choice'
      ? ['Open the door', 'Follow the stars', 'Ask the keeper']
      : []
    gifts.saveGiftDraft({
      ...savedCreationDraft,
      brief: { ...savedCreationDraft.brief, participants, endingMode, endingChoices, puzzleDifficulty }
    }, wizard.browser.localStorage)
    const restored = gifts.loadGiftDraft(wizard.browser.localStorage)
    assert.equal(restored.brief.participants, participants, `${participants} participant setting round-trips`)
    assert.equal(restored.brief.endingMode, endingMode, `${endingMode} ending mode round-trips`)
    assert.deepEqual(restored.brief.endingChoices, endingChoices, `${endingMode} ending choices round-trip`)
    assert.equal(restored.brief.puzzleDifficulty, puzzleDifficulty, `${puzzleDifficulty} difficulty round-trips`)
  }
  assert.equal(wizard.requests.length, 0, 'Wizard edits never prepare a story without an explicit submit')
  wizard.unmount()
  console.log('PASS shared creation wizard persists participants, all five difficulties, narrative style, endings and final choices')
  const reviewProps = {
    story: {
      ownerToken: 'creator-only-token',
      brief: {
        creatorName: 'Creator Example', recipientName: 'Recipient Example',
        dedication: undefined, gift: { dedication: 'A personal dedication' },
        durationMinutes: 10, romance: 'sweet', language: 'en-US',
        message: 'PRIVATE_FINAL_MESSAGE', solution: 'PRIVATE_ANSWER', hints: ['PRIVATE_HINT']
      },
      content: {
        title: 'The Gift Story',
        scenes: [
          { title: 'First Scene', body: 'First scene content', clue: 'First clue' },
          { title: 'Second Scene', body: 'Second scene content', clue: 'Second clue' }
        ]
      },
      expiresAt: null
    },
    hasMedia: false, hasVoice: false, uploadPending: false
  }
  const preSendReview = mountPreSendCheck(reviewProps)
  assert.equal(preSendReview.readiness.at(-1), false, 'A new creator review does not satisfy the send gate')
  preSendReview.click('Preview the recipient experience')
  const preview = () => preSendReview.nodes().find(node => node.props['aria-label'] === 'Recipient preview')
  const giftCover = () => preSendReview.nodes().find(node => node.props['aria-label'] === 'Gift cover')
  assert.ok(preview() && giftCover(), 'The creator preview begins with a distinct gift cover')
  const coverText = label(giftCover())
  const coverDetails = ['From Creator Example', 'For Recipient Example', 'The Gift Story', 'A personal dedication', 'About 10 minutes']
  assert.deepEqual(coverDetails.map(text => coverText.indexOf(text)).sort((a, b) => a - b), coverDetails.map(text => coverText.indexOf(text)),
    'The cover presents creator, recipient, title, dedication, and duration in order')
  const previewText = label(preview())
  assert.ok(previewText.indexOf('Sweet romance') < previewText.indexOf('From Creator Example'),
    'A romantic story shows its content notice before its cover, matching the recipient flow')
  for (const disclosure of ['Local-only creator review', 'create a recipient session', 'record recipient progress', 'Private answers', 'messages', 'hints']) {
    assert.ok(previewText.includes(disclosure), 'Preview explains privacy boundary: ' + disclosure)
  }
  for (const privateValue of ['PRIVATE_FINAL_MESSAGE', 'PRIVATE_ANSWER', 'PRIVATE_HINT', 'creator-only-token']) {
    assert.ok(!previewText.includes(privateValue), 'Creator-only data is not revealed: ' + privateValue)
  }
  preSendReview.click('Review story scenes')
  assert.ok(label(preview()).includes('First scene content'))
  assert.ok(!label(preview()).includes('Second scene content'), 'Review advances one scene at a time')
  preSendReview.click('Next scene')
  assert.ok(label(preview()).includes('Second scene content'))
  preSendReview.click('Previous scene')
  assert.ok(label(preview()).includes('First scene content'))
  preSendReview.click('Next scene')
  preSendReview.click('I reviewed the clues')
  assert.equal(preview(), undefined)
  assert.equal(preSendReview.readiness.at(-1), false, 'Preview completion alone does not bypass the remaining send checks')
  const reviewChecks = preSendReview.nodes().filter(node => node.type === 'input')
  assert.equal(reviewChecks.length, 2)
  reviewChecks[0].props.onChange({ target: { checked: true } })
  reviewChecks[1].props.onChange({ target: { checked: true } })
  preSendReview.setProps({ ...reviewProps, hasVoice: true })
  assert.equal(preSendReview.readiness.at(-1), false, 'Changing required review inputs resets preview and checks')
  assert.ok(!preSendReview.nodes().some(node => node.props['aria-label'] === 'Recipient preview'))
  assert.equal(preSendReview.nodes().filter(node => node.type === 'input').some(node => node.props.checked), false)
  console.log('PASS creator pre-send review shows cover then scenes without creating recipient progress or exposing private data')

  const preferenceValues = new Map([['muse-preferences', JSON.stringify({ language: 'es-ES', duration: 15 })]])
  const preferenceCreator = await mount('#new', null, null, {}, preferenceValues)
  assert.equal(preferenceCreator.field('shared-language').props.value, 'es-ES')
  assert.equal(preferenceCreator.nodes().some(node => node.type === 'select' && node.props.value === 15), true)
  assert.equal(preferenceCreator.nodes().find(node => node.type === '../components/ExplicitConsent').props.checked, false)
  assert.equal(preferenceCreator.requests.some(request => request.action === 'create'), false, 'Loading preferences never prepares a story')
  const consent = () => preferenceCreator.nodes().find(node => node.type === '../components/ExplicitConsent')
  consent().props.onChange(true)
  preferenceCreator.field('shared-language').props.onChange({ target: { value: 'ar-SA' } })
  await preferenceCreator.flush()
  const duration = preferenceCreator.nodes().find(node => node.type === 'select' && node.props.value === 15)
  duration.props.onChange({ target: { value: '20' } })
  await preferenceCreator.flush()
  assert.deepEqual(JSON.parse(preferenceValues.get('muse-preferences')), { language: 'ar-SA', duration: 20 })
  assert.ok(preferenceCreator.nodes().some(node => node.type === 'p' &&
    label(node).includes('Shared Story is included in Tellumia Plus') &&
    label(node).includes('120 AI interactions')),
  'Shared Story uses the package allowance')
  assert.equal(consent().props.checked, false, 'Changing remembered language or duration never preserves AI consent')
  console.log('PASS gift creation remembers validated language and duration without remembering consent')

  const refreshValues = new Map([['muse-preferences', JSON.stringify({ language: 'es-ES', duration: 15 })]])
  const beforeRefresh = await mount('#new', null, null, {}, refreshValues)
  beforeRefresh.field('brief-creatorName').props.onChange({ target: { value: 'Synthetic sender' } })
  let immediateDraft = gifts.loadGiftDraft(beforeRefresh.browser.localStorage)
  assert.equal(immediateDraft.brief.creatorName, 'Synthetic sender', 'Name edits persist synchronously, before render/effect/debounce')
  await beforeRefresh.flush()
  beforeRefresh.field('brief-recipientName').props.onChange({ target: { value: 'Synthetic recipient' } })
  immediateDraft = gifts.loadGiftDraft(beforeRefresh.browser.localStorage)
  assert.equal(immediateDraft.brief.creatorName, 'Synthetic sender')
  assert.equal(immediateDraft.brief.recipientName, 'Synthetic recipient', 'The latest name is in storage immediately')
  await beforeRefresh.flush()
  assert.equal(beforeRefresh.timers.some((_, index) => beforeRefresh.timerDelays[index] === 600), true, 'The longer coalescing save may still be pending')
  assert.equal(immediateDraft.brief.language, 'es-ES')
  assert.equal(immediateDraft.brief.durationMinutes, 15)
  const afterRefresh = await mount('#new', null, null, {}, refreshValues)
  await afterRefresh.click('Restore draft')
  assert.equal(afterRefresh.field('brief-creatorName').props.value, 'Synthetic sender')
  assert.equal(afterRefresh.field('brief-recipientName').props.value, 'Synthetic recipient')
  assert.equal(afterRefresh.field('shared-language').props.value, 'es-ES')
  assert.equal(afterRefresh.requests.some(request => request.action === 'create'), false, 'Reloading a draft never prepares a story')
  console.log('PASS immediate refresh of #new restores names saved synchronously before the debounce')

  const restoredValues = new Map([['muse-preferences', JSON.stringify({ language: 'zh-CN', duration: 15 })]])
  gifts.saveGiftDraft({
    version: 1,
    brief: {
      creatorName: 'Draft sender', recipientName: '', narration: 'Warm', setting: '', recipientHints: '',
      goal: '', solution: '', message: '', durationMinutes: 5, language: 'hi-IN',
      gift: { occasion: 'birthday', dedication: '', allowReply: false }
    },
    assistanceHintsText: '', alternativeAnswersText: '', savedAt: '2026-10-18T00:00:00.000Z'
  }, {
    getItem: key => restoredValues.get(key) ?? null,
    setItem: (key, value) => restoredValues.set(key, value),
    removeItem: key => restoredValues.delete(key)
  })
  const restoredCreator = await mount('#new', null, null, {}, restoredValues)
  restoredCreator.nodes().find(node => node.type === '../components/ExplicitConsent').props.onChange(true)
  await restoredCreator.click('Restore draft')
  assert.equal(restoredCreator.field('shared-language').props.value, 'hi-IN', 'Restored gift draft keeps its own language')
  assert.equal(restoredCreator.nodes().some(node => node.type === 'select' && node.props.value === 5), true, 'Restored gift draft keeps its own duration')
  assert.equal(restoredCreator.nodes().find(node => node.type === '../components/ExplicitConsent').props.checked, false,
    'Restoring gift writing always requires fresh consent')
  assert.deepEqual(JSON.parse(restoredValues.get('muse-preferences')), { language: 'zh-CN', duration: 15 },
    'Restoring an older draft does not overwrite the main preferences')
  assert.equal(restoredCreator.requests.some(request => request.action === 'create'), false, 'Restoring writing never prepares a story')
  console.log('PASS restoring gift writing does not restore consent or overwrite main preferences')

  const creator = await mount('#new')
  await creator.click('Birthday')
  creator.field('brief-creatorName').props.onChange({ target: { value: 'Sender' } })
  await creator.flush()
  const giftDraftRaw = () => creator.values.get(gifts.GIFT_DRAFT_KEY)
  creator.field('brief-recipientName').props.onChange({ target: { value: 'Recipient' } })
  await creator.flush()
  creator.timers.at(-1)()
  const saved = gifts.loadGiftDraft(creator.browser.localStorage)
  assert.equal(saved.brief.gift.occasion, 'birthday')
  assert.equal(saved.brief.language, 'en-US')
  for (const excluded of ['creatorCode', 'ownerToken', 'playToken', 'aiConsent', 'mediaUrl', 'voiceUrl']) {
    assert.equal(giftDraftRaw().includes(excluded), false, `Gift drafts do not store ${excluded}`)
  }
  creator.field('shared-language').props.onChange({ target: { value: 'uk-UA' } })
  await creator.flush()
  creator.timers.at(-1)()
  assert.equal(gifts.loadGiftDraft(creator.browser.localStorage).brief.language, 'uk-UA',
    'A gift story can explicitly use Ukrainian regardless of the initial language preference')
  assert.ok(creator.nodes().some(node => label(node).includes('Story language (independent of your Tellumia language)')))
  assert.ok(creator.nodes().some(node => label(node).includes('It can differ from your Tellumia interface language')))
  creator.nodes().find(node => node.type === '../components/RomanceOptions').props.onChange('spicy')
  await creator.flush()
  creator.timers.at(-1)()
  assert.equal(gifts.loadGiftDraft(creator.browser.localStorage).brief.romance, 'spicy')
  assert.equal(gifts.loadGiftDraft(creator.browser.localStorage).brief.romanceConfirmed, undefined)
  assert.equal(saved.brief.creatorName, 'Sender')
  await creator.click('Continue')
  assert.ok(creator.nodes().some(node => label(node) === '2/3 · The story'))
  await creator.click('Continue')
  assert.equal(creator.nodes().filter(node => node.type === 'fieldset' && !node.props.hidden && !node.props['aria-label']).length, 1)
  const creatorBrief = gifts.loadGiftDraft(creator.browser.localStorage).brief
  assert.notEqual(creatorBrief.participants, 'together', 'The default recipient-only setting does not imply together play')
  assert.equal(creatorBrief.adventure, undefined, 'The wizard does not create an adventure or turn-taking configuration by default')
  assert.equal(creator.nodes().some(node => node.type === 'label' && label(node).includes('Cooperative story')), false,
    'The creator no longer offers the removed cooperative setup controls')
  const active = creator.nodes().find(node => node.type === 'fieldset' && !node.props.hidden && !node.props['aria-label'])
  const confirmationLabel = flatten(active).find(node => node?.type === 'label' && label(node).includes(romance.romanceCopy().creatorConfirmation))
  assert.ok(confirmationLabel, 'Creator acknowledgment is visible on the final step')
  flatten(confirmationLabel).find(node => node?.type === 'input').props.onChange({ target: { checked: true } })
  await creator.flush()
  creator.field('brief-creatorName').props.onChange({ target: { value: 'Edited sender' } })
  await creator.flush()
  const resetLabel = creator.nodes().find(node => node.type === 'label' && label(node).includes(romance.romanceCopy().creatorConfirmation))
  assert.equal(flatten(resetLabel).find(node => node?.type === 'input').props.checked, false, 'Story edits revoke creator acknowledgment')
  console.log('PASS three-step creator retains occasion and autosaves partial writing')
  const player = {
    title: 'A gift', description: 'A mystery', creatorName: 'Sender', recipientName: 'Recipient', durationMinutes: 5,
    scene: { title: 'One', body: 'A scene', clue: 'A clue' }, sceneIndex: 0, sceneCount: 1, discoveries: [],
    solved: true, skipped: false, canSkip: false, revealedHints: [], hintsRemaining: 0, message: 'A final message',
    gift: { occasion: 'birthday', dedication: 'A note', allowReply: true }
  }
  const automaticComplete = await mount('#play=automatic-complete-fixture', {
    ...player, gift: undefined, endingMode: 'automatic',
    scene: { title: 'The last scene', body: 'The final scene comes before the reveal.', clue: 'A final clue' }
  })
  automaticComplete.nodes().find(node => node.type === '../components/StoryModeControl').props.onChange('read')
  await automaticComplete.flush()
  const automaticScene = automaticComplete.nodes().find(node =>
    node.type === 'section' && node.props['aria-label'] === language.recipientCopy().scene(1, 1))
  const automaticPassage = automaticComplete.nodes().find(node =>
    node.type === '../components/StoryPassage' && node.props.text === 'The final scene comes before the reveal.')
  const automaticReveal = automaticComplete.nodes().find(node => node.type === '../components/SharedStoryReveal')
  assert.ok(automaticScene && automaticPassage && automaticReveal,
    'Automatic completion presents its final scene and reveal in read mode')
  assert.equal(automaticPassage.props.mode, 'read', 'The final scene passage follows the selected read mode')
  assert.ok(automaticComplete.nodes().indexOf(automaticScene) < automaticComplete.nodes().indexOf(automaticReveal),
    'The final scene is shown before the automatic message reveal')
  assert.ok(automaticComplete.nodes().some(node => node.type === 'p' &&
    label(node) === creationCopy.sharedCreationCopy('en-US').completed))
  assert.equal(automaticComplete.nodes().some(node => node.type === 'input' && node.props.maxLength === 200), false,
    'Automatic completion does not expose a guess field')
  const automaticListening = await mount('#play=automatic-listen-fixture', {
    ...player, gift: undefined, endingMode: 'automatic', message: 'A final private message',
    scene: { title: 'The last scene', body: 'The final scene comes before the reveal.', clue: 'A final clue' }
  })
  automaticListening.nodes().find(node => node.type === '../components/StoryModeControl').props.onChange('listen')
  await automaticListening.flush()
  const sceneNarration = automaticListening.nodes().find(node =>
    node.props?.text === 'The last scene. The final scene comes before the reveal.')
  const listeningReveal = automaticListening.nodes().find(node => node.type === '../components/SharedStoryReveal')
  assert.ok(sceneNarration && listeningReveal,
    'Listen mode provides narration for the final scene and the revealed message')
  assert.ok(automaticListening.nodes().indexOf(sceneNarration) < automaticListening.nodes().indexOf(listeningReveal),
    'The final-scene narration control precedes the message reveal in listen mode')
  assert.equal(listeningReveal.props.mode, 'listen')
  assert.equal(listeningReveal.props.listening, true)
  assert.equal(listeningReveal.props.message, 'A final private message',
    'The listening reveal receives the message after the final-scene narration control')
  const recipient = await mount('#play=fixture', player)
  assert.equal(recipient.nodes().find(node => node.type === '../components/SiteNavigation').props.recipient, true, 'Recipient menu stays minimal')
  assert.ok(recipient.button(language.recipientCopy().openStory))
  assert.equal(recipient.nodes().some(node => node.props.id === 'gift-reply'), false)
  await recipient.click(language.recipientCopy().openStory)
  recipient.field('gift-reply').props.onChange({ target: { value: 'A private thanks' } })
  await recipient.flush()
  const submit = () => recipient.nodes().find(node => node.type === 'form').props.onSubmit({ preventDefault() {} })
  submit(); await recipient.flush()
  assert.equal(recipient.field('gift-reply').props.value, 'A private thanks')
  assert.ok(recipient.nodes().some(node => label(node) === 'Test reply failure'))
  submit(); await recipient.flush()
  assert.equal(recipient.requests.filter(request => request.action === 'reply').length, 2)
  assert.ok(recipient.button(language.recipientCopy().updateReply))
  assert.ok(!recipient.nodes().some(node => node.type === 'a' && node.props.href === '/shared?create=1#new'))
  const arabic = await mount('#play=arabic-fixture', { ...player, language: 'ar-SA' })
  assert.ok(arabic.nodes().some(node => node.type === 'section' && node.props.lang === 'ar-SA' && node.props.dir === 'rtl'))
  assert.ok(arabic.button(language.recipientCopy('ar-SA').openStory))
  assert.equal(arabic.dictationLanguage(), 'ar-SA', 'Recipient dictation follows the story language')
  console.log('PASS gift cover gates the player and private reply failures preserve text for retry')
  const romanticPlayer = { ...player, romance: 'spicy', language: 'ar-SA', title: 'PRIVATE_ROMANCE_TITLE', gift: { ...player.gift, dedication: 'PRIVATE_ROMANCE_DEDICATION' } }
  const gated = await mount('#play=romance-fixture', romanticPlayer)
  const romanceText = romance.romanceCopy('ar-SA')
  assert.equal(JSON.stringify(gated.nodes()).includes('PRIVATE_ROMANCE'), false)
  assert.equal(gated.requests.length, 1)
  assert.equal(gated.values.has('muse-shared-player:romance-fixture'), false, 'No session saved before consent')
  assert.equal(gated.button(romanceText.open).props.disabled, true)
  assert.equal(gated.nodes().some(node => node.type === '../components/NarrationControls'), false)
  assert.equal(gated.nodes().some(node => node.type === '../components/StudioNarration'), false)
  gated.nodes().find(node => node.type === 'input' && node.props.type === 'checkbox').props.onChange({ target: { checked: true } })
  await gated.flush()
  await gated.click(romanceText.open)
  assert.equal(gated.requests.at(-1).romanceConfirmed, true)
  assert.ok(gated.button(language.recipientCopy('ar-SA').openStory))
  const declined = await mount('#play=decline-fixture', romanticPlayer)
  await declined.click(romanceText.decline)
  assert.equal(declined.requests.length, 1)
  assert.equal(JSON.stringify(declined.nodes()).includes('PRIVATE_ROMANCE'), false)
  assert.ok(declined.nodes().some(node => node.props.role === 'status' && label(node) === romanceText.declined))
  const reopened = await mount('#play=romance-fixture', romanticPlayer)
  assert.equal(reopened.button(romanceText.open).props.disabled, true, 'Consent not restored on reopening')
  const expiredSession = 'd'.repeat(64)
  const savedPlayerSession = new Map([['muse-shared-player:resume-fixture', expiredSession]])
  const resumed = await mount('#play=resume-fixture', romanticPlayer, null, { invalidSavedSession: expiredSession }, savedPlayerSession)
  resumed.nodes().find(node => node.type === 'input' && node.props.type === 'checkbox').props.onChange({ target: { checked: true } })
  await resumed.flush()
  await resumed.click(romanceText.open)
  await resumed.flush()
  assert.deepEqual(resumed.requests.filter(request => request.action === 'open').map(request => request.sessionToken), [expiredSession, expiredSession, undefined])
  assert.equal(savedPlayerSession.get('muse-shared-player:resume-fixture'), 'c'.repeat(64), 'Recovered session is persisted for the next visit')
  assert.ok(resumed.nodes().some(node => node.props.role === 'status' && label(node).includes('earlier progress may not be available')))
  console.log('PASS romance gates even cover/narration, requires fresh explicit opt-in and declines without another request')
  const studioPlayer = await mount('#play=studio-fixture', { ...player, solved: false, romance: 'sweet' })
  assert.equal(studioPlayer.narrationConfiguration()[3], undefined,
    'Shared stories use the same cloud/device provider selection as private stories')
  studioPlayer.nodes().find(node => node.type === 'input' && node.props.type === 'checkbox').props.onChange({ target: { checked: true } })
  await studioPlayer.flush()
  await studioPlayer.click(romance.romanceCopy().open)
  await studioPlayer.click(language.recipientCopy().openStory)
  const recipientMode = studioPlayer.nodes().find(node => node.type === '../components/StoryModeControl')
  assert.equal(recipientMode.props.mode, null)
  assert.ok(studioPlayer.nodes().filter(node => node.type === '../components/StoryPassage').every(node => node.props.mode === null), 'Shared passages start hidden until an experience is selected')
  assert.ok(!studioPlayer.nodes().some(node => node.type === '../components/StudioNarration'), 'Read mode never loads audio controls')
  const requestsBeforeListen = studioPlayer.requests.length
  const narrationBeforeListen = studioPlayer.narrationCalls.length
  recipientMode.props.onChange('listen')
  await studioPlayer.flush()
  assert.equal(studioPlayer.requests.length, requestsBeforeListen, 'Starting Listen does not call APIs before needed')
  assert.equal(studioPlayer.narrationCalls.length, narrationBeforeListen + 1,
    'Selecting Listen immediately starts the shared scene using the configured narration provider')
  assert.ok(studioPlayer.narrationCalls.at(-1)[0].startsWith(`${player.scene.title}. ${player.scene.body}`),
    `Listen starts the active shared scene: ${studioPlayer.narrationCalls.at(-1)[0]}`)
  assert.deepEqual(studioPlayer.narrationCalls.at(-1)[2], { autoPlay: true })
  const recipientStudio = studioPlayer.nodes().find(node => node.type === '../components/StudioNarration')
  assert.ok(recipientStudio)
  assert.equal(recipientStudio.props.playRequest, 0, 'Saved audio remains an optional manual alternative, not a second required Listen action')
  assert.equal(typeof recipientStudio.props.onReadAlong, 'function', 'Prepared audio reports progressive text position')
  recipientStudio.props.onReadAlong(12, true)
  await studioPlayer.flush()
  assert.ok(studioPlayer.nodes().some(node => node.type === '../components/StoryPassage' && node.props.active && node.props.position === 12))
  studioPlayer.nodes().find(node => node.type === '../components/StoryModeControl').props.onChange('read')
  await studioPlayer.flush()
  assert.ok(!studioPlayer.nodes().some(node => node.type === '../components/StoryPassage' && node.props.active), 'Switching to reading reveals all scene text')
  assert.ok(!studioPlayer.nodes().some(node => node.type === '../components/PageIllustration'), 'Recipient story has no decorative banner')
  const disclosure = studioPlayer.nodes().find(node => node.type === 'details' && label(node).startsWith('About this private story'))
  assert.ok(disclosure && !disclosure.props.open)
  const earlyRecipient = await mount('#play=early-fixture', {
    ...player, solved: false, gift: undefined, sceneIndex: 0, sceneCount: 2
  })
  assert.equal(earlyRecipient.nodes().some(node => node.type === 'input' && node.props.maxLength === 200), false,
    'A non-final scene does not expose the final-answer input')
  assert.equal(earlyRecipient.nodes().some(node => node.type === 'button' && label(node) === language.recipientCopy().tryAnswer), false,
    'A non-final scene does not expose the final-answer action')
  const earlyAdventure = await mount('#play=early-adventure-fixture', {
    ...player, solved: false, gift: undefined, sceneIndex: 0, sceneCount: 2,
    adventure: { pending: false, actionsRemaining: 10, budgetRemaining: 20, budget: 30, revision: 0, choiceMode: 'free' }
  })
  assert.equal(earlyAdventure.nodes().some(node => node.type === 'input' && node.props.maxLength === 200), false,
    'A non-final adventure scene does not expose a guess input')
  assert.equal(earlyAdventure.nodes().some(node => node.type === 'button' && label(node) === language.recipientCopy().tryAnswer), false,
    'A non-final adventure scene does not expose a guess action')
  const earlyEndingChoice = await mount('#play=early-ending-choice-fixture', {
    ...player, solved: false, gift: undefined, sceneIndex: 0, sceneCount: 2,
    endingMode: 'choice', endingChoices: ['Open the door', 'Follow the stars', 'Ask the keeper']
  })
  assert.equal(earlyEndingChoice.nodes().some(node => node.type === 'button' &&
    ['Open the door', 'Follow the stars', 'Ask the keeper'].includes(label(node))), false,
  'Final choices are withheld until the final scene')
  const activeRecipient = await mount('#play=active-fixture', { ...player, solved: false, gift: undefined, language: 'en-US' })
  const guessInput = activeRecipient.nodes().find(node => node.type === 'input' && node.props.maxLength === 200)
  guessInput.props.onFocus()
  guessInput.props.onChange({ target: { value: 'An editable answer' } })
  await activeRecipient.flush()
  assert.ok(activeRecipient.nodes().some(node => node.type === 'input' && node.props.value === 'An editable answer'))
  const answerDrafts = [...activeRecipient.values].filter(([key]) => key.startsWith('muse-shared-recipient-draft:'))
  assert.equal(answerDrafts.length, 1)
  assert.match(answerDrafts[0][0], /:answer:0$/)
  assert.ok(!answerDrafts[0][0].includes('active-fixture'), 'Recipient capability is hashed rather than saved in the draft key')
  assert.deepEqual(JSON.parse(answerDrafts[0][1]), { revision: 0, text: 'An editable answer' })
  assert.ok(!answerDrafts[0][1].includes('c'.repeat(64)), 'Draft values contain no session token')
  const resumedRecipient = await mount('#play=active-fixture', { ...player, solved: false, gift: undefined }, null, {}, activeRecipient.values)
  assert.equal(resumedRecipient.nodes().find(node => node.type === 'input' && node.props.maxLength === 200).props.value, 'An editable answer',
    'Unsent recipient answers are restored for the same story and revision')
  const nextScene = await mount('#play=active-fixture', { ...player, solved: false, gift: undefined, sceneIndex: 1, sceneCount: 2 }, null, {}, activeRecipient.values)
  assert.equal(nextScene.nodes().find(node => node.type === 'input' && node.props.maxLength === 200).props.value, '',
    'Answers from earlier revisions are not restored into the next scene')
  const endingChoice = await mount('#play=ending-choice-fixture', {
    ...player, solved: false, gift: undefined, sceneIndex: 1, sceneCount: 2,
    endingMode: 'choice', endingChoices: ['Open the door', 'Follow the stars', 'Ask the keeper']
  })
  await endingChoice.click('Follow the stars')
  assert.equal(endingChoice.requests.at(-1).action, 'ending-choice')
  assert.equal(endingChoice.requests.at(-1).choiceIndex, 1,
    'Choosing the second final option sends its zero-based choice index')
  assert.ok(!activeRecipient.nodes().some(node => node.type === '../components/MicrophoneCheck'), 'Recipient reading does not expose diagnostic tools')
  const hints = await mount('#play=hints-fixture', { ...player, solved: false, gift: undefined, hintsRemaining: 2 })
  assert.ok(hints.nodes().some(node => node.type === 'details' && !node.props.open &&
    flatten(node).some(child => child?.type === 'summary' && label(child) === language.recipientCopy().hintTitle)), 'Hints are optional and collapsed')
  const pendingPlayer = { ...player, gift: undefined, solved: false, adventure: {
    pending: true, actionsRemaining: 10, budgetRemaining: 20, budget: 30, revision: 0, choiceMode: 'free'
  } }
  const livePlayer = { ...pendingPlayer, adventure: { ...pendingPlayer.adventure, pending: false } }
  const teamPlayer = { ...livePlayer, adventure: { ...livePlayer.adventure, turnTaking: true, actionsUsed: 0 } }
  const together = await mount('#play=together-fixture', teamPlayer)
  assert.ok(together.nodes().some(node => node.props.role === 'status' && label(node).includes("Recipient's turn")),
    'Pass-and-play starts with the recipient turn')
  teamPlayer.adventure.actionsUsed = 1
  together.render()
  assert.ok(together.nodes().some(node => node.props.role === 'status' && label(node).includes("Sender's turn")),
    'After an action, the other participant takes the next turn')
  const live = await mount('#play=listen-fixture', livePlayer)
  live.nodes().find(node => node.type === '../components/StoryModeControl').props.onChange('listen')
  await live.flush()
  assert.equal(live.narrationCalls.length, 1, 'Live shared adventures start device narration directly on Listen')
  assert.equal(live.narrationCalls[0][0], `${livePlayer.scene.body} ${livePlayer.scene.clue}`)
  assert.deepEqual(live.narrationCalls[0][2], { autoPlay: true })
  live.nodes().find(node => node.type === '../components/StoryModeControl').props.onChange('read')
  await live.flush()
  livePlayer.adventure.revision++
  live.render()
  assert.equal(live.nodes().find(node => node.type === '../components/StoryModeControl').props.mode, null, 'A new live turn is gated synchronously, before effects, so Read cannot flash the next scene')
  live.unmount()
  const failures = {}
  const pendingAdventure = await mount('#play=pending-fixture', pendingPlayer, null, failures)
  assert.ok(!pendingAdventure.nodes().some(node => node.type === 'button' && label(node) === language.recipientCopy().refreshProgress))
  const paidBefore = pendingAdventure.requests.filter(request => request.action === 'adventure').length
  const stopsBefore = pendingAdventure.narrationStops()
  pendingAdventure.field('adventure-action').props.onChange({ target: { value: 'Keep my draft' } })
  await pendingAdventure.flush()
  const actionDraft = [...pendingAdventure.values].find(([key]) => key.startsWith('muse-shared-recipient-draft:') && key.endsWith(':action:0'))
  assert.ok(actionDraft, 'Freeform recipient actions use a separate story/revision draft key')
  assert.deepEqual(JSON.parse(actionDraft[1]), { revision: 0, text: 'Keep my draft' })
  assert.ok(!actionDraft[0].includes('pending-fixture'))
  assert.ok(!actionDraft[1].includes('c'.repeat(64)))
  const resumedAction = await mount('#play=pending-fixture', { ...pendingPlayer, adventure: { ...pendingPlayer.adventure } }, null, {}, pendingAdventure.values)
  assert.equal(resumedAction.field('adventure-action').props.value, 'Keep my draft',
    'Unsent freeform actions restore only for their story and revision')
  assert.equal(pendingAdventure.timerDelays.at(-1), 3000)
  failures.open = true
  pendingAdventure.timers.at(-1)()
  await pendingAdventure.flush()
  assert.equal(pendingAdventure.timerDelays.at(-1), 15000, 'Failed progress checks use a slower automatic retry')
  assert.ok(pendingAdventure.nodes().some(node => label(node) === 'Progress temporarily unavailable'))
  failures.open = false
  pendingPlayer.adventure.pending = false
  pendingAdventure.timers.at(-1)()
  await pendingAdventure.flush()
  assert.equal(pendingAdventure.requests.at(-1).action, 'open', 'Pending turns refresh automatically with a read-only request')
  assert.equal(pendingAdventure.requests.filter(request => request.action === 'adventure').length, paidBefore, 'Automatic checks never generate a paid turn')
  assert.equal(pendingAdventure.field('adventure-action').props.value, 'Keep my draft', 'Progress checks preserve typed drafts')
  assert.equal(pendingAdventure.narrationStops(), stopsBefore, 'Progress checks do not explicitly stop narration')
  assert.equal(pendingAdventure.activeTimers.size, 0, 'Settled turns stop polling')
  const unmountedAdventure = await mount('#play=unmount-fixture', { ...pendingPlayer, adventure: { ...pendingPlayer.adventure, pending: true } })
  assert.equal(unmountedAdventure.activeTimers.size, 1)
  unmountedAdventure.unmount()
  assert.equal(unmountedAdventure.activeTimers.size, 0, 'Leaving the story cancels pending progress checks')
  assert.equal(recipientStudio.props.generate, undefined)
  assert.equal(recipientStudio.props.check, undefined)
  const audio = await recipientStudio.props.load(0, new AbortController().signal)
  assert.equal(audio.type, 'audio/mpeg')
  assert.deepEqual(studioPlayer.requests.at(-1), { action: 'studio-audio', token: 'studio-fixture', sessionToken: 'c'.repeat(64), sceneIndex: 0, romanceConfirmed: true })
  console.log('PASS recipient Studio is gated behind fresh romance acceptance and cover, loads bytes with session, never exposes generation')
  const owner = await mount('#manage=fixture', null, {
    brief: { creatorName: 'Sender', recipientName: 'Recipient', message: 'The surprise', solution: 'A secret', gift: player.gift, durationMinutes: 5 },
    content: { title: 'A gift', description: 'A mystery', scenes: [player.scene] }, expiresAt: null, playToken: 'gift-play-token'
  })
  assert.equal(owner.narrationConfiguration()[3], undefined,
    'Creator preview can use configured Google narration with its explicit consent gate')
  const tools = owner.nodes().find(node => node.props['aria-label'] === 'Sender tools')
  assert.ok(tools && !tools.props.open, 'Advanced sender tools stay collapsed')
  assert.ok(!owner.nodes().some(node => node.props['aria-label'] === 'Private management link'), 'The management link is not shown on the post-create screen')
  assert.ok(!owner.nodes().some(node => node.type === '../components/GiftProgress'), 'Progress is not presented as part of the creator review')
  assert.ok(!owner.nodes().some(node => node.type === '../components/PreSendCheck'), 'Reviewing the visible story no longer requires a second checklist')
  assert.ok(!owner.nodes().some(node => node.type === 'button' && ['Create new story', 'Reuse this brief'].includes(label(node))))
  const sceneArticle = owner.nodes().find(node => node.props['aria-label'] === 'Story scene 1')
  assert.ok(sceneArticle && !flatten(tools).includes(sceneArticle), 'The story is visible outside sender tools')
  const readingPanel = owner.nodes().find(node => node.props['aria-label'] === 'Read prepared story')
  assert.ok(readingPanel && readingPanel.props.open && flatten(readingPanel).includes(sceneArticle),
    'Read mode prints the full story without another click')
  const sharePanel = owner.nodes().find(node => node.type === '../components/ShareGiftStory')
  assert.ok(sharePanel, 'The share action follows the full visible story review')
  assert.equal(sharePanel.props.buttonLabel, 'Share your story')
  assert.ok(!owner.nodes().some(node => node.type === 'button' && ['Review and share', 'Save title'].includes(label(node))),
    'The title prompt and extra review step are removed')
  owner.nodes().find(node => node.type === '../components/StoryModeControl').props.onChange('listen')
  await owner.flush()
  const ownerStudio = owner.nodes().find(node => node.type === '../components/StudioNarration')
  assert.ok(ownerStudio)
  assert.ok(!flatten(tools).includes(ownerStudio), 'Prepared narration is visible before expanding sender tools')
  assert.equal(typeof ownerStudio.props.onAmbientStart, 'function', 'Sender preview includes the same ambience as recipient playback')
  let studioPauses = 0
  ownerStudio.props.audioRef.current = { pause() { studioPauses++ } }
  const deviceFallback = owner.nodes().find(node => node.props.label === 'Listen with device voice (quality varies)')
  assert.equal(deviceFallback.props.deviceVoice, true, 'The free fallback explicitly bypasses cloud narration')
  deviceFallback.props.beforeSpeak()
  assert.equal(studioPauses, 1, 'Choosing device speech first stops any prepared audio')
  assert.deepEqual(await ownerStudio.props.check(0, new AbortController().signal), { enabled: true, ready: false, blocked: false })
  assert.equal((await ownerStudio.props.generate(0, new AbortController().signal)).ready, true)
  assert.deepEqual(owner.requests.at(-1), { action: 'studio-generate', token: 'fixture', sceneIndex: 0, consentVersion: 'test' })
  await ownerStudio.props.load(0, new AbortController().signal)
  assert.deepEqual(owner.requests.at(-1), { action: 'studio-audio', token: 'fixture', preview: true, sceneIndex: 0 })
  const rotateLabel = 'Replace recipient link (invalidates the previous one)'
  assert.ok(owner.button(rotateLabel), 'Advanced sender tools retain recipient-link replacement')
  const voiceComponent = owner.nodes().find(node => node.type === '../components/GiftVoiceRecorder')
  assert.ok(voiceComponent)
  voiceComponent.props.onChange(new File([new Uint8Array(32044)], 'test.wav', { type: 'audio/wav' }))
  await owner.flush()
  const sharePanelWithPendingVoice = owner.nodes().find(node => node.type === '../components/ShareGiftStory')
  assert.equal(sharePanelWithPendingVoice.props.disabled, true, 'Sharing is disabled while an upload is pending')
  await owner.click('Upload replacement recording')
  assert.deepEqual(owner.requests.filter(request => request.action.startsWith('voice-')).map(request => request.action), ['voice-start', 'voice-finish'])
  const initialRequests = owner.requests.length
  await owner.flush()
  assert.equal(owner.requests.length, initialRequests, 'No background reply polling')
  await owner.click('Refresh replies')
  assert.ok(owner.nodes().some(node => label(node) === 'A voluntary thanks'))
  await owner.click('Use this reply for a follow-up')
  assert.equal(owner.button('Create follow-up story').props.disabled, true, 'Follow-up cannot generate before creator details and consent')
  owner.field('follow-up-direction').props.onChange({ target: { value: 'A new observatory mystery inspired by what they shared.' } })
  owner.field('follow-up-goal').props.onChange({ target: { value: 'Find the next constellation note.' } })
  owner.field('follow-up-solution').props.onChange({ target: { value: 'the silver star' } })
  await owner.flush()
  assert.equal(owner.button('Create follow-up story').props.disabled, true, 'Follow-up requires explicit AI consent')
  owner.nodes().find(node => node.type === '../components/ExplicitConsent').props.onChange(true)
  await owner.flush()
  await owner.click('Create follow-up story')
  const followupRequest = owner.requests.find(request => request.action === 'follow-up')
  assert.equal(followupRequest.reply, 'A voluntary thanks')
  assert.equal(followupRequest.direction, 'A new observatory mystery inspired by what they shared.')
  assert.equal(followupRequest.consentVersion, 'test')
  assert.ok(owner.nodes().some(node => node.type === 'h1' && label(node) === 'The Follow-up Story'))
  assert.equal(owner.browser.location.hash, '#manage=follow-up-owner-token')
  assert.equal(owner.savedStories.at(-1).content.title, 'The Follow-up Story')
  console.log('PASS owner recording upload and manual-only private replies are wired')
  const ownerNavigation = owner.nodes().find(node => node.type === '../components/SiteNavigation')
  assert.equal(ownerNavigation.props.pathname, '/shared')
  assert.equal(ownerNavigation.props.onCreateGift, undefined, 'Shared Story navigation no longer triggers gift creation')
  console.log('PASS shared-story management uses the Stories hub navigation')
  const consentListen = await mount('#play=cloud-listen-fixture', {
    ...player, solved: false, gift: undefined,
    adventure: { pending: false, actionsRemaining: 10, budgetRemaining: 20, budget: 30, revision: 0, choiceMode: 'free' }
  })
  consentListen.narrator.provider = 'google'
  consentListen.nodes().find(node => node.type === '../components/StoryModeControl').props.onChange('listen')
  await consentListen.flush()
  assert.equal(consentListen.narrationCalls.length, 0, 'Shared-story cloud playback waits for explicit consent')
  consentListen.narrator.cloudConsent = true
  await consentListen.flush()
  assert.equal(consentListen.narrationCalls.length, 1, 'Granting cloud consent starts the pending listen action')
  assert.equal(consentListen.narrationCalls[0][2].autoPlay, true)
  console.log('PASS shared-story cloud narration waits for explicit consent and then starts playback')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
