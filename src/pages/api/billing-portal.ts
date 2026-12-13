import type { NextApiRequest, NextApiResponse } from 'next'
import { createClient } from '@supabase/supabase-js'
import { stripeClient } from '../../lib/billing'
import { requireAccount } from '../../lib/accountAuth'
import { SharedStoryError } from '../../lib/sharedStory'
import { apiSafety } from '../../lib/operations'
import { requireStripeSandbox, requireSandboxAccount } from '../../lib/stripeSandbox'

// Sandbox-only Stripe customer portal. Fails closed: without the sandbox
// opt-in flags and a test key (sk_test_/rk_test_) no Stripe call is made,
// and any action other than the portal default ("subscribe") is rejected.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  if (!await apiSafety(req, res)) return
  if (req.headers.origin) {
    try {
      if (new URL(String(req.headers.origin)).host !== req.headers.host) {
        return res.status(403).json({ error: 'Cross-origin billing requests are not allowed.' })
      }
    } catch {
      return res.status(403).json({ error: 'Invalid request origin.' })
    }
  }
  try {
    // Fail closed before any Stripe client is built: sandbox opt-in plus a
    // test-only secret key are mandatory. Live keys never reach Stripe here.
    requireStripeSandbox()
    const account = await requireAccount(req, res)
    if (!account) return
    const action = req.body?.action ?? 'subscribe'
    if (action !== 'subscribe') {
      return res.status(400).json({ error: 'Unsupported billing action.' })
    }
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
    if (!siteUrl) throw new SharedStoryError('Muse portal is not configured yet.', 503)
    let origin: URL
    try { origin = new URL(siteUrl) } catch { throw new SharedStoryError('The public app URL is not configured correctly.', 503) }
    if (origin.protocol !== 'https:' && process.env.NODE_ENV === 'production') {
      throw new SharedStoryError('The public app URL must use HTTPS.', 503)
    }
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !serviceKey) throw new SharedStoryError('Subscription storage is not configured.', 503)
    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
    const { data: billingAccount, error: lookupError } = await admin
      .from('muse_billing_accounts')
      .select('stripe_customer_id')
      .eq('owner_id', account.id)
      .maybeSingle()
    if (lookupError) throw new SharedStoryError('Could not load your subscription. Please try again later.', 503)
    const customerId = billingAccount?.stripe_customer_id
    if (!customerId || !/^cus_[A-Za-z0-9]+$/.test(customerId)) {
      throw new SharedStoryError('No Stripe customer is linked to this account yet. Subscribe first.', 409)
    }
    const stripe = stripeClient()
    await requireSandboxAccount(stripe)
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: new URL('/account', origin).toString()
    })
    if (session.livemode !== false || !session.url?.startsWith('https://billing.stripe.com/')) {
      throw new SharedStoryError('Stripe did not return a sandbox portal link.', 503)
    }
    return res.status(200).json({ url: session.url })
  } catch (error) {
    return res.status(error instanceof SharedStoryError ? error.status : 503)
      .json({ error: error instanceof SharedStoryError ? error.message : 'Billing is temporarily unavailable.' })
  }
}
