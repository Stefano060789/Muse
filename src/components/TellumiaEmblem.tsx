const MOTES = [
  { x: 116, delay: '0s', drift: '-8px', size: 1.3 },
  { x: 124, delay: '1.6s', drift: '9px', size: 1 },
  { x: 119, delay: '3.1s', drift: '-3px', size: 1.5 },
  { x: 127, delay: '4.5s', drift: '6px', size: 0.9 }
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
        <linearGradient id="emblem-wax" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#f3e2dc" />
          <stop offset="45%" stopColor="#fffaf5" />
          <stop offset="100%" stopColor="#ecd5cf" />
        </linearGradient>
        <linearGradient id="emblem-gilt" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d8b67e" />
          <stop offset="50%" stopColor="#b8925a" />
          <stop offset="100%" stopColor="#9c7744" />
        </linearGradient>
      </defs>

      <circle className="em-glow" cx="120" cy="96" r="96" fill="url(#emblem-glow)" />
      <circle className="em-halo" cx="120" cy="96" r="90" stroke="#b8925a" strokeWidth=".8" strokeDasharray="0.6 7.4" strokeLinecap="round" />
      <circle className="em-halo em-halo--inner" cx="120" cy="96" r="72" stroke="#c9a6a3" strokeWidth=".6" strokeDasharray="14 6" opacity=".55" />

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

      <g className="em-candle">
        <path className="em-draw em-fill" pathLength={1} style={{ ['--d' as string]: '.5s' }}
          d="M92 194c0-3.2 12.5-5.6 28-5.6s28 2.4 28 5.6-12.5 6.2-28 6.2-28-3-28-6.2Z" fill="#f8ece4" stroke="url(#emblem-gilt)" strokeWidth="1.3" />
        <path className="em-draw" pathLength={1} style={{ ['--d' as string]: '.6s' }}
          d="M147 192c6-1.5 11 .5 11 4.5s-5 6-10.5 4.5" stroke="url(#emblem-gilt)" strokeWidth="1.3" strokeLinecap="round" />
        <path className="em-draw em-fill" pathLength={1} style={{ ['--d' as string]: '.7s' }}
          d="M107 136c0-3 5.8-4.6 13-4.6s13 1.6 13 4.6v55c0 1.6-5.8 2.8-13 2.8s-13-1.2-13-2.8v-55Z" fill="url(#emblem-wax)" stroke="#b8925a" strokeWidth="1.1" strokeLinejoin="round" />
        <ellipse cx="120" cy="136" rx="13" ry="3.6" fill="#fffaf5" stroke="#c9a6a3" strokeWidth=".9" />
        <path className="em-drip" d="M110.5 137.5v9a2.3 2.3 0 0 0 4.6 0v-7.6" fill="#fffaf5" stroke="#c9a6a3" strokeWidth=".9" strokeLinecap="round" />
        <path className="em-drip em-drip--late" d="M126 138v15a2.3 2.3 0 0 0 4.6 0v-13.4" fill="#fffaf5" stroke="#c9a6a3" strokeWidth=".9" strokeLinecap="round" />
        <path d="M112 150v36" stroke="#fffdf9" strokeWidth="2" strokeLinecap="round" opacity=".8" />
        <path d="M120 135.5v-9" stroke="#5f3a40" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      <g className="em-flame">
        <path className="em-flame__outer" fill="url(#emblem-flame-outer)" stroke="#b8925a" strokeWidth=".9"
          d="M120 70c8 14 18 25 16.5 38.5-1.2 10-7.8 15.5-16.5 15.5s-15.3-5.5-16.5-15.5C102 95 112 84 120 70Z" />
        <path className="em-flame__mid" fill="url(#emblem-flame-mid)"
          d="M120 88c5 9 10 16 9 24-.8 6-4.4 9-9 9s-8.2-3-9-9c-1-8 4-15 9-24Z" />
        <path className="em-flame__core" fill="#fffaf0"
          d="M120 102c2.6 5 5 8.6 4.5 12.5-.4 3.4-2.2 5-4.5 5s-4.1-1.6-4.5-5c-.5-3.9 1.9-7.5 4.5-12.5Z" />
      </g>

      <g className="em-embers">
        {MOTES.map(mote => (
          <circle key={mote.delay} className="em-ember" cx={mote.x} cy="70" r={mote.size} fill="#d9a66f"
            style={{ ['--delay' as string]: mote.delay, ['--drift' as string]: mote.drift }} />
        ))}
      </g>

      <path className="em-spark" d="M196 52c.6 4 2.2 5.6 6 6.2-3.8.6-5.4 2.2-6 6.2-.6-4-2.2-5.6-6-6.2 3.8-.6 5.4-2.2 6-6.2Z" fill="#d8b67e" />
      <path className="em-spark em-spark--late" d="M44 112c.45 3 1.6 4.2 4.5 4.6-2.9.45-4.05 1.6-4.5 4.6-.45-3-1.6-4.15-4.5-4.6 2.9-.4 4.05-1.6 4.5-4.6Z" fill="#c9a6a3" />
    </svg>
  )
}
