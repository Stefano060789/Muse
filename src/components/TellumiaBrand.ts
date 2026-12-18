import { createElement as h, Fragment } from 'react'

export default function TellumiaBrand() {
  return h(Fragment, null,
    h('svg', { className: 'tellumia-mark', viewBox: '0 0 40 40', 'aria-hidden': true, fill: 'none' },
      h('circle', { className: 'tm-glow', cx: 20, cy: 6.5, r: 6, fill: '#ffe3bf' }),
      h('path', { d: 'M18.1 11.6c0-.5.9-.8 1.9-.8s1.9.3 1.9.8v4.6h-3.8Z', fill: '#fffaf5', stroke: '#b8925a', strokeWidth: 0.8, strokeLinejoin: 'round' }),
      h('path', { d: 'M20 10.9V9.9', stroke: '#5f3a40', strokeWidth: 0.7, strokeLinecap: 'round' }),
      h('path', { className: 'tm-flame', d: 'M20 2.6c1.8 2.3 2.8 4 2.5 5.5-.3 1.3-1.2 2-2.5 2s-2.2-.7-2.5-2c-.3-1.5.7-3.2 2.5-5.5Z', fill: '#e9c9a0', stroke: '#b8925a', strokeWidth: 0.8, strokeLinejoin: 'round' }),
      h('path', { className: 'tm-page tm-page--left', d: 'M18.5 15.2c-3.4-1.7-7.2-1.9-11.5-.6v13.2c4.3-1.2 8.1-.8 13 2V16', stroke: '#9a5560', strokeWidth: 1.2, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      h('path', { className: 'tm-page tm-page--right', d: 'M21.5 15.2c3.4-1.7 7.2-1.9 11.5-.6v13.2c-4.3-1.2-8.1-.8-13 2', stroke: '#9a5560', strokeWidth: 1.2, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      h('path', { d: 'M20 16v13.8', stroke: '#b8925a', strokeWidth: 1, strokeLinecap: 'round' }),
      h('path', { d: 'M10 19c1.9-.3 3.8-.1 5.6.5M10 22c1.9-.3 3.8-.1 5.6.5M30 19c-1.9-.3-3.8-.1-5.6.5M30 22c-1.9-.3-3.8-.1-5.6.5', stroke: '#c9a6a3', strokeWidth: 0.8, strokeLinecap: 'round' })
    ),
    h('span', { className: 'tellumia-wordmark' }, h('span', null, 'Tell'), h('span', null, 'umia'))
  )
}
