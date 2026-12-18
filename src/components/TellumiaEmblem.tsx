const EMBERS = [
  { x: 114, delay: '0s', drift: '-10px', size: 1.6 },
  { x: 124, delay: '1.3s', drift: '12px', size: 1.2 },
  { x: 118, delay: '2.4s', drift: '-4px', size: 1.9 },
  { x: 128, delay: '3.6s', drift: '8px', size: 1.1 },
  { x: 110, delay: '4.7s', drift: '-14px', size: 1.4 },
  { x: 121, delay: '5.8s', drift: '5px', size: 1.3 }
]

export default function TellumiaEmblem() {
  return (
    <svg className="tellumia-emblem" viewBox="0 0 240 280" aria-hidden="true" fill="none">
      <defs>
        <radialGradient id="emblem-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe9c4" stopOpacity=".95" />
          <stop offset="45%" stopColor="#f6d3b4" stopOpacity=".45" />
          <stop offset="100%" stopColor="#f4e4e0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="emblem-flame-outer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e7b9a4" />
          <stop offset="60%" stopColor="#e9c9a0" />
          <stop offset="100%" stopColor="#d9a66f" />
        </linearGradient>
        <linearGradient id="emblem-flame-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbe3cf" />
          <stop offset="100%" stopColor="#f3cf98" />
        </linearGradient>
        <linearGradient id="emblem-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffaf5" />
          <stop offset="100%" stopColor="#f6e7e1" />
        </linearGradient>
        <linearGradient id="emblem-gilt" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d8b67e" />
          <stop offset="50%" stopColor="#b8925a" />
          <stop offset="100%" stopColor="#9c7744" />
        </linearGradient>
      </defs>

      <circle className="em-glow" cx="120" cy="78" r="96" fill="url(#emblem-glow)" />
      <circle className="em-halo" cx="120" cy="78" r="92" stroke="#b8925a" strokeWidth=".8" strokeDasharray="0.6 7.4" strokeLinecap="round" />
      <circle className="em-halo em-halo--inner" cx="120" cy="78" r="74" stroke="#c9a6a3" strokeWidth=".6" strokeDasharray="14 6" opacity=".55" />

      <g className="em-book">
        <path className="em-draw" pathLength={1} style={{ ['--d' as string]: '.1s' }}
          d="M34 240 30 246c38-6 70-2 90 12 20-14 52-18 90-12l-4-6" stroke="#b8925a" strokeWidth="1.2" strokeLinejoin="round" />
        <path className="em-draw em-fill" pathLength={1} style={{ ['--d' as string]: '.25s' }}
          d="M120 198c-20-14-50-18-86-12v54c36-6 66-2 86 12V198Z" fill="url(#emblem-page)" stroke="#9a5560" strokeWidth="1.4" strokeLinejoin="round" />
        <path className="em-draw em-fill" pathLength={1} style={{ ['--d' as string]: '.35s' }}
          d="M120 198c20-14 50-18 86-12v54c-36-6-66-2-86 12V198Z" fill="url(#emblem-page)" stroke="#9a5560" strokeWidth="1.4" strokeLinejoin="round" />
        <g className="em-lines" stroke="#c9a6a3" strokeWidth=".9" strokeLinecap="round">
          <path d="M48 202c18-2 38 0 58 6M48 212c18-2 38 0 58 6M48 222c18-2 38 0 58 6M48 232c12-1 24 0 36 3" />
          <path d="M192 202c-18-2-38 0-58 6M192 212c-18-2-38 0-58 6M192 222c-18-2-38 0-58 6M192 232c-12-1-24 0-36 3" />
        </g>
        <path className="em-turning-page" d="M120 198c20-14 50-18 86-12v54c-36-6-66-2-86 12V198Z" fill="#fffaf5" stroke="#9a5560" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M120 198v54" stroke="url(#emblem-gilt)" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      <g className="em-torch">
        <path className="em-draw em-fill" pathLength={1} style={{ ['--d' as string]: '.55s' }}
          d="M112 120h16l-3.5 76h-9L112 120Z" fill="#f8ece4" stroke="url(#emblem-gilt)" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M113 136h14M114 156h12M115 176h10" stroke="#b8925a" strokeWidth="1" strokeLinecap="round" />
        <path className="em-draw em-fill" pathLength={1} style={{ ['--d' as string]: '.7s' }}
          d="M101 106c2 10 9 15 19 15s17-5 19-15H101Z" fill="#f4e4e0" stroke="url(#emblem-gilt)" strokeWidth="1.3" strokeLinejoin="round" />
        <ellipse cx="120" cy="106" rx="19" ry="3.4" fill="#fffaf5" stroke="#b8925a" strokeWidth="1.1" />
      </g>

      <g className="em-flame">
        <path className="em-flame__outer" fill="url(#emblem-flame-outer)" stroke="#b8925a" strokeWidth=".9"
          d="M120 22c12 22 28 38 25 60-2 15-12 24-25 24s-23-9-25-24c-3-22 13-36 25-60Z" />
        <path className="em-flame__mid" fill="url(#emblem-flame-mid)"
          d="M120 48c8 15 16 25 14 38-1.5 10-7 15-14 15s-12.5-5-14-15c-2-13 6-23 14-38Z" />
        <path className="em-flame__core" fill="#fffaf0"
          d="M120 70c4 9 8 15 7 22-.7 6-3.6 8.5-7 8.5s-6.3-2.5-7-8.5c-1-7 3-13 7-22Z" />
      </g>

      <g className="em-embers">
        {EMBERS.map(ember => (
          <circle key={ember.delay} className="em-ember" cx={ember.x} cy="40" r={ember.size} fill="#d9a66f"
            style={{ ['--delay' as string]: ember.delay, ['--drift' as string]: ember.drift }} />
        ))}
      </g>

      <path className="em-spark" d="M196 44c.6 4 2.2 5.6 6 6.2-3.8.6-5.4 2.2-6 6.2-.6-4-2.2-5.6-6-6.2 3.8-.6 5.4-2.2 6-6.2Z" fill="#d8b67e" />
      <path className="em-spark em-spark--late" d="M44 96c.45 3 1.6 4.2 4.5 4.6-2.9.45-4.05 1.6-4.5 4.6-.45-3-1.6-4.15-4.5-4.6 2.9-.4 4.05-1.6 4.5-4.6Z" fill="#c9a6a3" />
    </svg>
  )
}
