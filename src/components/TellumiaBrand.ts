import { createElement as h, Fragment } from 'react'

export default function TellumiaBrand() {
  return h(Fragment, null,
    h('svg', { className: 'tellumia-mark', viewBox: '0 0 40 40', 'aria-hidden': true, fill: 'none' },
      h('path', { d: 'M20 16V9m0 0c-3.8-3.4-3.8-6.2 0-8.8 3.8 2.6 3.8 5.4 0 8.8Z', fill: '#e8c887', stroke: '#e8c887', strokeWidth: 1.2, strokeLinejoin: 'round' }),
      h('path', { d: 'M17 13.5c-3.4-1.8-7.1-2-11-.7v14.4c4.1-1.3 8-.8 14 2.4V15.1m3-1.6c3.4-1.8 7.1-2 11-.7v14.4c-4.1-1.3-8-.8-14 2.4', stroke: '#fffaf0', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      h('path', { d: 'M20 15.1v14.5', stroke: '#d7b36e', strokeWidth: 1.3, strokeLinecap: 'round' }),
      h('path', { d: 'M9 17.3c2-.4 4.2-.2 6.2.5m-6.2 3c2-.4 4.2-.2 6.2.5m15-4c-2-.4-4.2-.2-6.2.5m6.2 3c-2-.4-4.2-.2-6.2.5', stroke: '#c9a86e', strokeWidth: 0.9, strokeLinecap: 'round' })
    ),
    h('span', { className: 'tellumia-wordmark' }, h('span', null, 'Tell'), h('span', null, 'umia'))
  )
}
