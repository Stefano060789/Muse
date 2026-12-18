import Head from 'next/head'
import { useEffect, useState } from 'react'

export default function AppInstallSupport() {
  const [error, setError] = useState('')
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator) || !window.isSecureContext) return
    let active = true
    void navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(() => {
      if (active) setError('App installation support could not load. Tellumia still works in this browser; check your connection and reload to retry.')
    })
    return () => { active = false }
  }, [])
  return <>
    <Head>
      <link rel="manifest" href="/manifest.webmanifest" />
      <link rel="icon" href="/icons/tellumia.svg" type="image/svg+xml" />
      <link rel="apple-touch-icon" href="/icons/tellumia-180.png" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500;600&display=swap" rel="stylesheet" />
      <title>Tellumia — Stories that bring light</title>
      <meta name="description" content="Step into a story made for you. Tellumia turns memories, interests, and relationships into adventures to keep and share." />
      <meta name="theme-color" content="#faf4ef" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-title" content="Tellumia" />
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    </Head>
    {error ? <p role="status" style={{ padding: '0.75rem 1.5rem', margin: 0, background: '#fffaf6', color: '#a14329' }}>{error}</p> : null}
  </>
}
