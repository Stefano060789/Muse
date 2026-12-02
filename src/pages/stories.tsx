import Head from 'next/head'
import Link from 'next/link'
import { storiesHubCopy } from '../lib/storiesHubCopy'
import { useInterfaceLanguage } from '../lib/interfaceLanguage'

export default function StoriesPage() {
  const language = useInterfaceLanguage()
  const copy = storiesHubCopy(language)
  return <>
    <Head>
      <title>{`Tellumia — ${copy.title}`}</title>
      <meta name="description" content={copy.subtitle} />
    </Head>
    <main className="atelier-page" lang={language}>
      <div className="atelier-shell atelier-shell--narrow">
        <p className="atelier-eyebrow">{copy.subtitle}</p>
        <h1 className="atelier-title">{copy.title}</h1>
        <section aria-label={copy.title} className="muse-story-paths">
          <article className="atelier-card muse-story-path">
            <span className="muse-story-path__mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none"><path d="M6 8.5c4-1 8-.6 10 1v16c-2-1.6-6-2-10-1v-16Zm20 0c-4-1-8-.6-10 1v16c2-1.6 6-2 10-1v-16Z" /><path d="M10 12h3m-3 4h3m6-4h3m-3 4h3" /></svg>
            </span>
            <h2>{copy.personalTitle}</h2>
            <p>{copy.personalDescription}</p>
            <Link href="/my-stories" className="atelier-button">{copy.personalAction}</Link>
          </article>
          <article className="atelier-card muse-story-path muse-story-path--shared">
            <span className="muse-story-path__mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none"><circle cx="11" cy="8.5" r="3" /><circle cx="21" cy="9.5" r="2.5" /><path d="M5 21c.3-3.8 2.3-5.8 6-5.8s5.7 2 6 5.8v.5H5V21Zm11.5-3.8c.8-1.4 2-2.1 3.8-2.1 3.1 0 4.7 2.1 4.7 5.4v1h-7.4" /><path d="M4 26c4-1.6 8-1.6 12 0 4-1.6 8-1.6 12 0M16 25.5V29" /></svg>
            </span>
            <h2>{copy.sharedTitle}</h2>
            <p>{copy.sharedDescription}</p>
            <p className="muse-story-path__note">{copy.sharedAllowance}</p>
            <Link href="/shared#new" className="atelier-button">{copy.sharedAction}</Link>
          </article>
        </section>
      </div>
    </main>
  </>
}
