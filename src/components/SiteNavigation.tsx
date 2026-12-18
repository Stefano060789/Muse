import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { interfaceText } from '../lib/interfaceLanguage'
import { storiesHubCopy } from '../lib/storiesHubCopy'
import type { StoryLanguageCode } from '../lib/storyLanguage'
import TellumiaBrand from './TellumiaBrand'
import { CameoIcon, GemIcon, HeartsIcon, KeepsakeIcon, MirrorIcon, QuillIcon } from './TellumiaIcons'

export default function SiteNavigation({ pathname, recipient = false, interfaceLanguage = 'en-US' }: {
  pathname: string
  recipient?: boolean
  interfaceLanguage?: StoryLanguageCode
}) {
  const language = interfaceLanguage
  const stories = storiesHubCopy(language)
  const destinations = [
    { id: 'myself', href: '/myself', label: interfaceText('navMyself', language), routes: ['/myself'], icon: <MirrorIcon /> },
    { id: 'my-story', href: '/my-stories', label: stories.personalTitle, routes: ['/my-stories', '/story'], icon: <QuillIcon /> },
    { id: 'shared', href: '/shared#new', label: stories.sharedTitle, routes: ['/shared', '/couples'], icon: <HeartsIcon /> },
    { id: 'archive', href: '/library', label: interfaceText('navArchive', language), routes: ['/library'], icon: <KeepsakeIcon /> },
    { id: 'plans', href: '/billing', label: interfaceText('navPlans', language), routes: ['/billing'], icon: <GemIcon /> }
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
        <Link href="/" className="atelier-brand" aria-label="Tellumia home">
          <TellumiaBrand />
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
            <CameoIcon />
          </Link>
        </> : null}
      </div>
    </header>
  )
}
