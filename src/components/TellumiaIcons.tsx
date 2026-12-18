import type { SVGProps } from 'react'

function Icon({ className = '', ...props }: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`tellumia-icon ${className}`} {...props} />
}

function Sparkle({ x, y, s = 1, late = false }: { x: number, y: number, s?: number, late?: boolean }) {
  return <path className={`ti-spark${late ? ' ti-spark--late' : ''}`}
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0-2c.2 1.3.7 1.8 2 2-1.3.2-1.8.7-2 2-.2-1.3-.7-1.8-2-2 1.3-.2 1.8-.7 2-2Z" />
}

export function MirrorIcon() {
  return <Icon className="ti-mirror">
    <ellipse className="ti-main" pathLength={1} cx="11" cy="9.25" rx="5" ry="6" />
    <ellipse className="ti-detail" cx="11" cy="9.25" rx="3.4" ry="4.4" opacity=".55" />
    <path className="ti-main" pathLength={1} d="M11 15.25v3.5m-1.6 2.6c.4-1.2.9-1.9 1.6-2.6.7.7 1.2 1.4 1.6 2.6" />
    <path className="ti-glint" d="M9.2 7.4c.4-.9 1-1.4 1.8-1.6" />
    <Sparkle x={18.5} y={4.5} />
  </Icon>
}

export function QuillIcon() {
  return <Icon className="ti-quill">
    <g className="ti-quill__feather">
      <path className="ti-main" pathLength={1} d="M19.8 3.2c-7 .9-11.4 6-12.6 13.4" />
      <path className="ti-main" pathLength={1} d="M19.8 3.2c-.2 5.6-3.4 10.3-9.6 12.2-.9.3-1.9.5-3 .6" />
      <path className="ti-detail" d="M11.2 10.8l3.2.4M13.8 7.6l2.6.2" opacity=".7" />
      <path d="M7.2 16.6 5.6 20.4" />
    </g>
    <path className="ti-ink" pathLength={1} d="M9.5 20.5c2.4-.7 4.9-.7 7.5 0 1.3.4 2.4.3 3.5-.3" opacity=".7" />
  </Icon>
}

export function HeartsIcon() {
  return <Icon className="ti-hearts">
    <path className="ti-main ti-heart" pathLength={1} d="M9.5 19.5S3.8 16.2 3.8 11.9a3 3 0 0 1 5.7-1.4 3 3 0 0 1 5.7 1.4c0 4.3-5.7 7.6-5.7 7.6Z" />
    <path className="ti-main ti-heart ti-heart--small" pathLength={1} d="M16.6 11.4s-3.3-2-3.6-4.6a2 2 0 0 1 3.6-1.3 2 2 0 0 1 3.6 1.3c-.2 2.6-3.6 4.6-3.6 4.6Z" />
    <Sparkle x={5.3} y={4.9} s={0.7} late />
  </Icon>
}

export function KeepsakeIcon() {
  return <Icon className="ti-keepsake">
    <path className="ti-main" pathLength={1} d="M4.5 11h15v8.5a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1V11Z" />
    <g className="ti-lid">
      <path d="M3.5 8.5h17V11h-17z" />
      <path d="M12 8.5c-1.2-2.6-4.6-3.4-4.6-1.5 0 1.2 2.3 1.5 4.6 1.5Zm0 0c1.2-2.6 4.6-3.4 4.6-1.5 0 1.2-2.3 1.5-4.6 1.5Z" />
    </g>
    <path d="M12 11v9.5" />
    <path className="ti-detail" d="M7 14.5h2.5m5 0H17" opacity=".55" />
  </Icon>
}

export function GemIcon() {
  return <Icon className="ti-gem">
    <path className="ti-main" pathLength={1} d="M7.2 4.5h9.6L20.5 9 12 20 3.5 9l3.7-4.5Z" />
    <path d="M3.5 9h17" />
    <path className="ti-detail" d="M9.6 4.5 8.3 9 12 20l3.7-11-1.3-4.5" opacity=".7" />
    <path className="ti-glint" d="M6.4 8.2 8.6 5.6" />
    <Sparkle x={20} y={3} s={0.6} />
  </Icon>
}

export function CameoIcon() {
  return <Icon className="ti-cameo">
    <ellipse className="ti-main" pathLength={1} cx="12" cy="12" rx="7.5" ry="9" />
    <circle cx="12" cy="9.6" r="2.4" />
    <path d="M7.6 17.4c.9-2.3 2.4-3.4 4.4-3.4s3.5 1.1 4.4 3.4" />
  </Icon>
}
