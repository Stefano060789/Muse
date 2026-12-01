import { parseStoryRomance, romanceCopy, type StoryRomance } from '../lib/storyRomance'
import type { StoryLanguageCode } from '../lib/storyLanguage'
import { interfaceFlowText } from '../lib/interfaceFlow'
import { useAccountPermissions } from '../lib/useAccountPermissions'
import { registrationCopy } from '../lib/registrationCopy'

export default function RomanceOptions({ value, onChange, confirmed, onConfirm, disabled = false, showConfirmation = true, language }: {
  value?: StoryRomance
  onChange: (value: StoryRomance | undefined) => void
  confirmed: boolean
  onConfirm: (value: boolean) => void
  disabled?: boolean
  showConfirmation?: boolean
  language?: StoryLanguageCode
}) {
  const copy = romanceCopy(language)
  const permissions = useAccountPermissions()
  const updateRomance = (next: string) => {
    onChange(next === '' ? undefined : parseStoryRomance(next))
    onConfirm(false)
  }
  return <details className="muse-romance-panel">
    <summary>{interfaceFlowText('romanceOptional', language ?? 'en-US')}{value ? ` · ${copy.title(value)}` : ''}</summary>
    <fieldset className="muse-romance-options" disabled={disabled}>
      <legend>{interfaceFlowText('romanceStyle', language ?? 'en-US')}</legend>
      <div className="muse-romance-options__choices">
        <label className="muse-romance-choice" data-selected={value === 'sweet'}>
          <input className="muse-visually-hidden muse-romance-choice__input" type="radio" name="story-romance" value="sweet" checked={value === 'sweet'} onChange={event => updateRomance(event.target.value)} />
          <span className="muse-romance-choice__content">
            <span className="muse-romance-choice__icon" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none"><path d="M16 26s-9-5.5-9-12a5.2 5.2 0 0 1 9-3.1 5.2 5.2 0 0 1 9 3.1c0 6.5-9 12-9 12Z" /><path d="M16 20c-2.1-1.5-3.2-3.1-3.2-4.7a3.2 3.2 0 0 1 6.4 0c0 1.6-1.1 3.2-3.2 4.7ZM16 10V7" /></svg>
            </span>
            <span className="muse-romance-choice__label">{copy.sweet}</span>
          </span>
        </label>
        <label className="muse-romance-choice muse-romance-choice--spicy" data-selected={value === 'spicy'}>
          <input className="muse-visually-hidden muse-romance-choice__input" type="radio" name="story-romance" value="spicy" checked={value === 'spicy'} onChange={event => updateRomance(event.target.value)} />
          <span className="muse-romance-choice__content">
            <span className="muse-romance-choice__icon" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none"><path d="M18.5 5c1.2 4-2.4 5.2-1 8.6 1.2-1 2-2.1 2-3.6 4.5 3.6 6.4 7.7 4.6 11.4A8.5 8.5 0 0 1 16 26a8.2 8.2 0 0 1-8.2-8.1c0-3.6 2.3-6.5 5.5-9.2-.1 3.1.8 4.6 2 5.2 1.4-2.8 1.8-5.4 3.2-8.9Z" /><path d="M16 17c1.7 1.5 2.4 2.8 2 4.2-.3 1.4-1.1 2.2-2 2.5-2-.6-3.4-1.8-3.5-3.6 0-1.4 1-2.4 2.1-3.3" /></svg>
            </span>
            <span className="muse-romance-choice__label">{copy.spicy}</span>
          </span>
        </label>
        <label className="muse-romance-choice muse-romance-choice--none" data-selected={!value}>
          <input className="muse-visually-hidden muse-romance-choice__input" type="radio" name="story-romance" value="" checked={!value} onChange={event => updateRomance(event.target.value)} />
          <span className="muse-romance-choice__content">
            <span className="muse-romance-choice__icon" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none"><path d="M6 8.5c4-1 8-.6 10 1v16c-2-1.6-6-2-10-1v-16Zm20 0c-4-1-8-.6-10 1v16c2-1.6 6-2 10-1v-16Z" /><path d="M10 12h3m-3 4h3m6-4h3m-3 4h3" /></svg>
            </span>
            <span className="muse-romance-choice__label">{interfaceFlowText('noRomance', language ?? 'en-US')}</span>
          </span>
        </label>
      </div>
    </fieldset>
    {value ? <>
      <p className="muse-romance-panel__notice">{copy.notice(value)}</p>
      {permissions.managed && !permissions.romance ? <p><a href="/account">{registrationCopy(language ?? 'en-US').settings}</a></p> : null}
      {showConfirmation && permissions.ready && !permissions.error && !permissions.managed ? <label className="muse-romance-panel__confirmation">
        <input type="checkbox" checked={confirmed} disabled={disabled} onChange={event => onConfirm(event.target.checked)} /> {copy.creatorConfirmation}
      </label> : null}
    </> : null}
  </details>
}
