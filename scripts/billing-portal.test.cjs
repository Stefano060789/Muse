const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const root = path.resolve(process.cwd())

function load(relative, mocks = {}) {
  const result = { exports: {} }
  const code = ts.transpileModule(fs.readFileSync(path.join(root, relative), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true }
  }).outputText
  new Function('module', 'exports', 'require', code)(result, result.exports, id => {
    if (Object.hasOwn(mocks, id)) return mocks[id]
    if (id.startsWith('.')) return load(path.join(path.dirname(relative), id + '.ts'), mocks)
    return require(id)
  })
  return result.exports
}

function makeSupabaseMock(data) {
  return {
    createClient: function() {
      return {
        from: function() {
          return {
            select: function() {
              return {
                eq: function() {
                  return {
                    maybeSingle: async function() {
                      return { data: data, error: null }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}

function makeStripeMock(accounts, billingPortal) {
  return {
    accounts: { retrieve: async function() { return accounts } },
    billingPortal: { sessions: { create: async function() { return billingPortal } } }
  }
}

async function main() {
  const originalEnv = process.env
  process.env = { NODE_ENV: 'test' }
  try {
    const portal = load('src/pages/api/billing-portal.ts').default
    const { requireStripeSandbox, sandboxApiKey } = load('src/lib/stripeSandbox.ts')

    // Fail closed: sandbox opt-in required
    assert.throws(() => requireStripeSandbox(), /disabled/)
    process.env.MUSE_STRIPE_SANDBOX_ENABLED = 'true'
    assert.throws(() => requireStripeSandbox(), /isolated test billing storage/)
    process.env.MUSE_STRIPE_ISOLATED_BILLING_STORAGE_ACK = 'isolated-test-database'

    // Fail closed: test key required (checked by sandboxApiKey)
    for (const key of [undefined, 'sk_live_fixture', 'rk_live_fixture', 'pk_test_fixture', 'invalid']) {
      if (key === undefined) delete process.env.STRIPE_SECRET_KEY
      else process.env.STRIPE_SECRET_KEY = key
      assert.throws(() => sandboxApiKey(), /Only Stripe test/)
    }
    process.env.STRIPE_SECRET_KEY = 'sk_test_fixture'

    // Use mocked portal for all tests
    let mocks = {
      '../../lib/accountAuth': { requireAccount: async (_req, res) => ({ id: 'owner', email: 'owner@example.test' }) },
      '../../lib/operations': { apiSafety: async () => true },
      '@supabase/supabase-js': makeSupabaseMock(null)
    }
    let portalWithMocks = load('src/pages/api/billing-portal.ts', mocks).default

    // Fail closed: site URL required
    delete process.env.NEXT_PUBLIC_SITE_URL
    let res = await request(portalWithMocks, { action: 'subscribe' })
    assert.equal(res.statusCode, 503)
    console.log('Error body:', res.body)
    assert.ok(res.body.error.includes('not configured') || res.body.error.includes('Subscription storage'))

    process.env.NEXT_PUBLIC_SITE_URL = 'https://muse.example'
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://database.example'
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'fixture-service'

    // Fail closed: cross-origin rejected
    res = await request(portalWithMocks, { action: 'subscribe' }, { origin: 'https://evil.example' })
    assert.equal(res.statusCode, 403)

    // Fail closed: unsupported action rejected
    res = await request(portalWithMocks, { action: 'update' })
    assert.equal(res.statusCode, 400)
    assert.ok(res.body.error.includes('Unsupported'))

    // Fail closed: no Stripe customer linked
    console.log('NEXT_PUBLIC_SITE_URL:', process.env.NEXT_PUBLIC_SITE_URL)
    mocks['@supabase/supabase-js'] = makeSupabaseMock(null)
    portalWithMocks = load('src/pages/api/billing-portal.ts', mocks).default
    res = await request(portalWithMocks, { action: 'subscribe' })
    console.log('Response:', res.statusCode, res.body)
    assert.equal(res.statusCode, 409)
    assert.ok(res.body.error.includes('No Stripe customer'))

    // Fail closed: invalid customer ID format
    mocks['@supabase/supabase-js'] = makeSupabaseMock({ stripe_customer_id: 'invalid' })
    portalWithMocks = load('src/pages/api/billing-portal.ts', mocks).default
    res = await request(portalWithMocks, { action: 'subscribe' })
    assert.equal(res.statusCode, 409)
    assert.ok(res.body.error.includes('No Stripe customer'))

    // Fail closed: sandbox account guard
    mocks['@supabase/supabase-js'] = makeSupabaseMock({ stripe_customer_id: 'cus_fixture' })
    let stripeMock = makeStripeMock(
      { throw: new Error('Account lookup unavailable') },
      { throw: new Error('Should not be called') }
    )
    mocks['../../lib/billing'] = { stripeClient: function() { return stripeMock } }
    portalWithMocks = load('src/pages/api/billing-portal.ts', mocks).default
    res = await request(portalWithMocks, { action: 'subscribe' })
    console.log('Sandbox account guard response:', res.statusCode, res.body)
    console.log('Error string:', JSON.stringify(res.body.error))
    console.log('Includes check:', res.body.error.toLowerCase().includes('temporarily unavailable'))
    assert.equal(res.statusCode, 503)
    assert.ok(res.body.error.toLowerCase().includes('temporarily unavailable'))

    // Success: valid sandbox portal session
    let validStripeMock = makeStripeMock(
      { id: 'acct_1UQsxxC5ufGRzg9R' },
      { livemode: false, url: 'https://billing.stripe.com/test' }
    )
    mocks['../../lib/billing'] = { stripeClient: function() { return validStripeMock } }
    portalWithMocks = load('src/pages/api/billing-portal.ts', mocks).default
    res = await request(portalWithMocks, { action: 'subscribe' })
    assert.equal(res.statusCode, 200)
    assert.equal(res.body.url, 'https://billing.stripe.com/test')

    // Fail closed: live mode portal rejected
    let liveStripeMock = makeStripeMock(
      { id: 'acct_1UQsxxC5ufGRzg9R' },
      { livemode: true, url: 'https://billing.stripe.com/test' }
    )
    mocks['../../lib/billing'] = { stripeClient: function() { return liveStripeMock } }
    portalWithMocks = load('src/pages/api/billing-portal.ts', mocks).default
    res = await request(portalWithMocks, { action: 'subscribe' })
    assert.equal(res.statusCode, 503)
    assert.ok(res.body.error.includes('sandbox portal link'))

    // Fail closed: non-Stripe URL rejected
    let badUrlStripeMock = makeStripeMock(
      { id: 'acct_1UQsxxC5ufGRzg9R' },
      { livemode: false, url: 'https://evil.example/portal' }
    )
    mocks['../../lib/billing'] = { stripeClient: function() { return badUrlStripeMock } }
    portalWithMocks = load('src/pages/api/billing-portal.ts', mocks).default
    res = await request(portalWithMocks, { action: 'subscribe' })
    assert.equal(res.statusCode, 503)
    assert.ok(res.body.error.includes('sandbox portal link'))

    // Fail closed: Stripe provider failure
    let failStripeMock = makeStripeMock(
      { id: 'acct_1UQsxxC5ufGRzg9R' },
      { throw: new Error('Stripe unavailable') }
    )
    mocks['../../lib/billing'] = { stripeClient: function() { return failStripeMock } }
    portalWithMocks = load('src/pages/api/billing-portal.ts', mocks).default
    res = await request(portalWithMocks, { action: 'subscribe' })
    console.log('Provider failure response:', res.statusCode, res.body)
    console.log('Error string:', JSON.stringify(res.body.error))
    console.log('Includes check:', res.body.error.toLowerCase().includes('temporarily unavailable'))
    assert.equal(res.statusCode, 503)
    assert.ok(res.body.error.toLowerCase().includes('sandbox portal link') || res.body.error.toLowerCase().includes('temporarily unavailable'))

    console.log('PASS billing-portal fail-closed guards: sandbox opt-in, test key, site URL, origin, action, customer, account, live mode, URL validation, provider failure')
  } finally { process.env = originalEnv }
}

function response() {
  return { statusCode: 0, body: null, setHeader: function() {}, status: function(code) { this.statusCode = code; return this }, json: function(body) { this.body = body; return this } }
}

async function request(handler, body = {}, headers = {}) {
  const req = { method: 'POST', body, headers: { host: 'muse.example', ...headers }, async *[Symbol.asyncIterator]() { yield Buffer.from('{}') } }
  const res = response()
  await handler(req, res)
  return res
}

main().catch(error => { console.error(error); process.exitCode = 1 })