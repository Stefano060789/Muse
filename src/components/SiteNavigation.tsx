import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { interfaceText } from '../lib/interfaceLanguage'
import { storiesHubCopy } from '../lib/storiesHubCopy'
import type { StoryLanguageCode } from '../lib/storyLanguage'

export default function SiteNavigation({ pathname, recipient = false, interfaceLanguage = 'en-US' }: {
  pathname: string
  recipient?: boolean
  interfaceLanguage?: StoryLanguageCode
}) {
  const language = interfaceLanguage
  const stories = storiesHubCopy(language)
  const destinations = [
    { id: 'myself', href: '/myself', label: interfaceText('navMyself', language), routes: ['/myself'], icon: <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="3.25" /><path d="M4.5 20c.5-4.4 3-6.5 7.5-6.5s7 2.1 7.5 6.5" /></svg> },
    { id: 'my-story', href: '/my-stories', label: stories.personalTitle, routes: ['/my-stories', '/story'], icon: <svg viewBox="0 0 24 24" fill="none"><path d="M3.5 5.5c3.2-.8 6-.4 8.5 1v13c-2.5-1.4-5.3-1.8-8.5-1v-13Zm17 0c-3.2-.8-6-.4-8.5 1v13c2.5-1.4 5.3-1.8 8.5-1v-13Z" /><path d="M6.5 9h2m-2 3h2m7-3h2m-2 3h2" /></svg> },
    { id: 'shared', href: '/shared#new', label: stories.sharedTitle, routes: ['/shared', '/couples'], icon: <svg viewBox="0 0 24 24" fill="none"><circle cx="8.5" cy="7.5" r="2.5" /><circle cx="16" cy="8.5" r="2" /><path d="M3.5 17c.3-3.2 2-4.8 5-4.8s4.7 1.6 5 4.8v.5h-10V17Zm10.2-3.4c.6-.8 1.4-1.2 2.6-1.2 2.4 0 3.8 1.6 4 4.4v.7h-6" /><path d="M4 21c2.7-1 5.3-1 8 0 2.7-1 5.3-1 8 0M12 20.5V22" /></svg> },
    { id: 'archive', href: '/library', label: interfaceText('navArchive', language), routes: ['/library'], icon: <svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16v13H4zM3 4h18v3H3zM9 11h6m-6 3h6" /></svg> },
    { id: 'plans', href: '/billing', label: interfaceText('navPlans', language), routes: ['/billing'], icon: <svg viewBox="0 0 24 24" fill="none"><path d="m12 3 2.2 5.2 5.6.5-4.3 3.7 1.3 5.5-4.8-2.9-4.8 2.9 1.3-5.5-4.3-3.7 5.6-.5L12 3Z" /><path d="M19 18v3m1.5-1.5h-3" /></svg> }
  ]
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  useEffect(() => { setMenuOpen(false) }, [pathname, recipient])
  return (
    <header className="muse-site-header" onKeyDown={event => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
        menuButton.current?.focus()
      }
    }}>
      <div className="atelier-header">
        <Link href="/" className="atelier-brand" aria-label={interfaceText('museHome', language)}>
          <svg aria-hidden="true" viewBox="0 0 32 40" fill="none"><path d="M16 35V14M16 24C5 23 3 14 5 5c9 2 14 9 11 19Zm0 7c10 0 15-8 12-17-8 2-13 9-12 17Z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Muse
        </Link>
        {!recipient ? <>
          <button ref={menuButton} type="button" className="muse-nav-toggle"
            aria-label={interfaceText('navMenu', language)} aria-expanded={menuOpen}
            aria-controls="muse-primary-navigation" onClick={() => setMenuOpen(open => !open)}>
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
          <nav id="muse-primary-navigation" aria-label="Main navigation" data-open={menuOpen}>
            {destinations.map(({ id, href, label, routes, icon }) => (
              <Link key={href} href={href} className="muse-nav-link" onClick={() => setMenuOpen(false)}
                aria-current={routes.includes(pathname) ? 'page' : undefined}>
                <span className={`muse-nav-icon muse-nav-icon--${id}`} aria-hidden="true">{icon}</span>
                <span className="muse-nav-label">{label}</span>
              </Link>
            ))}
          </nav>
          <Link href="/my-stories" className="muse-nav-begin">{stories.personalAction}</Link>
          <Link href="/account" className="muse-nav-account" aria-label={interfaceText('navSettings', language)}
            aria-current={pathname === '/account' ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M4.5 20c.5-4.3 3-6.5 7.5-6.5s7 2.2 7.5 6.5" />
            </svg>
          </Link>
        </> : null}
      </div>
    </header>
  )
}
