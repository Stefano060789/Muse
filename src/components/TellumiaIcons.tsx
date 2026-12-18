import type { SVGProps } from 'react'

function Icon(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props} />
}

export function MirrorIcon() {
  return <Icon>
    <ellipse cx="11" cy="9.25" rx="5" ry="6" />
    <ellipse cx="11" cy="9.25" rx="3.4" ry="4.4" opacity=".55" />
    <path d="M11 15.25v3.5m-1.6 2.6c.4-1.2.9-1.9 1.6-2.6.7.7 1.2 1.4 1.6 2.6" />
    <path d="M9.2 7.4c.4-.9 1-1.4 1.8-1.6" />
    <path d="M18.5 2.5c.2 1.3.7 1.8 2 2-1.3.2-1.8.7-2 2-.2-1.3-.7-1.8-2-2 1.3-.2 1.8-.7 2-2Z" />
  </Icon>
}

export function QuillIcon() {
  return <Icon>
    <path d="M19.8 3.2c-7 .9-11.4 6-12.6 13.4" />
    <path d="M19.8 3.2c-.2 5.6-3.4 10.3-9.6 12.2-.9.3-1.9.5-3 .6" />
    <path d="M11.2 10.8l3.2.4M13.8 7.6l2.6.2" opacity=".7" />
    <path d="M7.2 16.6 5.6 20.4" />
    <path d="M9.5 20.5c2.4-.7 4.9-.7 7.5 0 1.3.4 2.4.3 3.5-.3" opacity=".7" />
  </Icon>
}

export function HeartsIcon() {
  return <Icon>
    <path d="M9.5 19.5S3.8 16.2 3.8 11.9a3 3 0 0 1 5.7-1.4 3 3 0 0 1 5.7 1.4c0 4.3-5.7 7.6-5.7 7.6Z" />
    <path d="M16.6 11.4s-3.3-2-3.6-4.6a2 2 0 0 1 3.6-1.3 2 2 0 0 1 3.6 1.3c-.2 2.6-3.6 4.6-3.6 4.6Z" />
    <path d="M5.3 3.5c.15.9.5 1.25 1.4 1.4-.9.15-1.25.5-1.4 1.4-.15-.9-.5-1.25-1.4-1.4.9-.15 1.25-.5 1.4-1.4Z" />
  </Icon>
}

export function KeepsakeIcon() {
  return <Icon>
    <path d="M4.5 11h15v8.5a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1V11Z" />
    <path d="M3.5 8.5h17V11h-17z" />
    <path d="M12 8.5v12" />
    <path d="M12 8.5c-1.2-2.6-4.6-3.4-4.6-1.5 0 1.2 2.3 1.5 4.6 1.5Zm0 0c1.2-2.6 4.6-3.4 4.6-1.5 0 1.2-2.3 1.5-4.6 1.5Z" />
    <path d="M7 14.5h2.5m5 0H17" opacity=".55" />
  </Icon>
}

export function GemIcon() {
  return <Icon>
    <path d="M7.2 4.5h9.6L20.5 9 12 20 3.5 9l3.7-4.5Z" />
    <path d="M3.5 9h17" />
    <path d="M9.6 4.5 8.3 9 12 20l3.7-11-1.3-4.5" opacity=".7" />
    <path d="M20 1.8c.12.75.43 1.06 1.2 1.2-.77.14-1.08.45-1.2 1.2-.12-.75-.43-1.06-1.2-1.2.77-.14 1.08-.45 1.2-1.2Z" />
  </Icon>
}

export function CameoIcon() {
  return <Icon>
    <ellipse cx="12" cy="12" rx="7.5" ry="9" />
    <circle cx="12" cy="9.6" r="2.4" />
    <path d="M7.6 17.4c.9-2.3 2.4-3.4 4.4-3.4s3.5 1.1 4.4 3.4" />
  </Icon>
}
