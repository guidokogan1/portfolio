import './benefitflow-screens.css'

// Reconstructed design studies. All accounts, contacts and activity are fictional.
const symbols = {
  home: 'e2c2', search: 'e30c', up: 'e08e', down: 'e136', next: 'e13a', right: 'e06c',
  lists: 'eadc', enrich: 'e094', settings: 'e270', learning: 'e62c', support: 'e584',
  download: 'e20c', mail: 'e218', company: 'e102', broker: 'e582', edit: 'e34c',
  plus: 'e3d4', expand: 'e1d0', history: 'e1a0', close: 'e4f6', sparkle: 'e6a2',
} as const

function icon(key: keyof typeof symbols) {
  return `<i class="bui-icon">&#x${symbols[key]};</i>`
}

const orb = '<i class="bui-orb"></i>'
const brand = `<svg viewBox="0 0 32 32" fill="none"><path d="M2 5Q16 -1 30 5Q30 22 16 30Q2 22 2 5" fill="#1156de"/><path d="M2 5Q17 5 24 23Q30 15 30 5Q16 -1 2 5" fill="#0c1b45"/><path d="M16 30Q20 28 24 23L16 11L8 23Z" fill="#18c4f8"/><circle cx="16" cy="14" r="6" fill="#fff"/></svg>`

function navigation(mode: 'feed' | 'expanded' | 'compact') {
  const compact = mode === 'compact'
  const home = mode === 'feed'
  return `<span class="bui-nav ${compact ? 'bui-rail' : ''}">
    <strong>${brand}${compact ? '' : 'BenefitFlow'}</strong>
    <span class="bui-find">${compact ? '⌘K' : icon('search') + 'Find anything <small>⌘K</small>'}</span>
    <span class="${home ? 'active' : ''}">${icon('home')} Home</span>
    <span class="${home ? '' : 'active'}">${icon('search')} Search ${icon(home ? 'next' : 'down')}</span>
    ${mode === 'expanded' ? `<span class="bui-sub"><b>Employers</b><span>Employer contacts</span><span>Brokers</span><span>Broker contacts</span><span>Service providers</span></span>` : ''}
    <span>${icon('lists')} Lists ${icon('next')}</span>
    <span>${orb} Agent</span>
    <span>${icon('enrich')} Enrich</span>
    <span class="bui-spacer"></span>
    ${home ? `<span class="bui-ad">Use BenefitFlow in ChatGPT, Claude and more ${icon('right')}</span>` : ''}
    <span>${icon('settings')} Settings</span>
    <span>${icon('learning')} Learning</span>
    <span>${icon('support')} Support</span>
    <span>${icon('download')} Downloads</span>
    <span class="bui-person"><b>DR</b>${compact ? '' : 'Dana Reed' + icon('down')}</span>
  </span>`
}

const accounts = [
  ['SR', 'Sorrel Ridge Logistics', 'Fort Wayne, IN', 'Freight trucking', '1,846', 'Medical premiums rose 18.4% ahead of the July renewal', 'A', 'Very High', 'MO', 'GH'],
  ['TF', 'Tallgrass Fabrication', 'Salina, KS', 'Manufacturing', '1,274', 'A new Head of Benefits joined this week', 'A−', 'High', 'MC', 'EB'],
  ['CM', 'Coldwater Mesa Health', 'Grand Junction, CO', 'Healthcare', '962', 'Primary broker changed to Vantry & Hale', 'B+', 'High', 'LP', 'JL'],
  ['MC', 'Merrow Creek Foods', 'Madison, WI', 'Food processing', '2,085', 'Benefits renew in 45 days', 'A', 'High', 'AN', 'RR'],
]

const pin = (row: number, number: number) => (row ? '' : `<i class="bui-pin">${number}</i>`)

export function feedScreen() {
  return `<span class="bui bui-feed">
    ${navigation('feed')}
    <span class="bui-main">
      <span class="bui-greeting">Good afternoon, Dana</span>
      <span class="bui-subtitle"><b>4 accounts</b> match your signals today, ranked by signal strength and fit</span>
      <span class="bui-ask">${orb} Who just hired a new benefits leader? ${icon('up')}</span>
      <span class="bui-title">Opportunity Feed <span>${icon('company')} Employers <small>4</small><span>${icon('broker')} Broker offices &nbsp;2</span></span></span>
      <span class="bui-description">Employers with upcoming renewals, new HR leaders or rising costs &nbsp; ${icon('edit')} <u>Edit setup</u></span>
      <span class="bui-tabs">Recently added &nbsp; 0 <b>All &nbsp; 4</b></span>
      <span class="bui-table">
        <span class="bui-row"><span></span>Account<span>Fit</span><span>Signal</span><span>Contacts</span><span>Actions</span></span>
        ${accounts.map(([id, name, city, sector, count, reason, fit, signal, a, b], row) => `<span class="bui-row">
          <span></span><span class="bui-company"><strong>${id}</strong><b>${name}</b>${city} &nbsp;·&nbsp; ${sector} &nbsp;·&nbsp; ${count} employees<span>${reason}${pin(row, 1)}</span></span>
          <span class="bui-fit">${fit}${pin(row, 2)}</span><span class="bui-signal">${signal}</span>
          <span class="bui-faces"><b>${a}</b><b>${b}</b></span><span class="bui-action">${icon('mail')} Draft email${pin(row, 3)}</span>
        </span>`).join('')}
      </span>
    </span>
  </span>`
}

export function sidebarScreen() {
  return `<span class="bui bui-side">${navigation('expanded')}${navigation('compact')}</span>`
}

export function agentScreen() {
  return `<span class="bui bui-agent">
    <span class="bui-toolbar">Agent ${icon('down')}${icon('plus')}${icon('history')}${icon('expand')}${icon('close')}</span>
    <span class="bui-welcome">
      <strong>Good afternoon, Dana</strong>
      Who are we prospecting today?
      <span class="bui-prompts">
        ${[['search', 'Search for brokers, employers, or contacts'], ['lists', 'Build a target list'], ['mail', 'Draft an email'], ['company', 'Summarize a profile'], ['sparkle', 'What can you do for me?']].map(([key, label]) => `<span>${icon(key as keyof typeof symbols)}${label}</span>`).join('')}
      </span>
    </span>
    <span class="bui-input">Ask the Agent to do anything… ${icon('right')}</span>
  </span>`
}
