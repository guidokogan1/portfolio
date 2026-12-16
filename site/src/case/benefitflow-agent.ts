import './benefitflow-agent.css'

// A closed, fictional dataset keeps every example reproducible, including the full Search view.
const companies = [
  ['Sorrel Ridge Logistics', 'Clearwater Millworks', 'Elm Grove Foods', 'Aspen Lane Textiles', 'Riverstone Electric', 'Juniper Field Labs', 'Cedar Vale Press', 'Copper Hill Farms', 'Union Row Supply', 'Lakebend Studios'],
  ['Foxhill Freight', 'Prairie Stone Foods', 'Alder Lane Packaging', 'Clover Bend Transit', 'Fern Hill Products', 'Willow Glen Media', 'Rosewood Leasing', 'Fieldstone Mills', 'Maple Road Signs', 'Red Oak Systems'],
  ['Northline Steel', 'Linden Creek Health', 'Brightfield Printing', 'Timber Vale Freight', 'Daybreak Tooling', 'Lake Arbor Supply', 'Granite Bay Goods', 'Reed Park Foods', 'Beacon Ridge Labs', 'Pine Hill Motors'],
]
const months = ['July', 'August', 'September']
const cities = ['Fort Wayne', 'South Bend', 'Evansville', 'Lafayette', 'Indianapolis']
const accounts = companies.flatMap((names, month) => names.map((name, i) => ({
  name, month, city: cities[(i + month) % cities.length],
  size: [1846, 920, 715, 376, 248, 1280, 984, 407, 333, 221][i] + month * 20,
  selfFunded: i < 5,
  date: months[month].slice(0, 3) + ' ' + [1, 12, 23, 6, 14, 18, 3, 7, 21, 28][i],
  increase: [18.4, 9.2, 6.8, 5.1, 8.4, 12, 7.4, 6.3, 4, 3.2][i] + month,
  prior: [792, 500, 250, 193, 96, 630, 450, 182, 145, 104][i] * 10000,
})))
type Account = typeof accounts[number]
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 })
const arrow = '<span aria-hidden="true">→</span>'

function filter(label: string, values: string[]) {
  return `<label>${label}<select>${values.map(value => `<option>${value}</option>`).join('')}</select></label>`
}

const scenes = [
  {
    label: 'Search',
    title: 'From search to conversation.',
    text: 'Brokers knew who they wanted to reach. Finding those companies meant learning our filters. I designed FlowPilot to turn a question into a search they could see and edit.',
    evidence: `<div class="bf-launch"><strong>34%</strong><p>of sessions ended without a prompt at launch. I designed, coded and shipped a welcome screen with tasks brokers could try in one click.</p></div>`,
    status: 'Interactive example',
    example: `<p class="bf-query" aria-live="polite"></p>
      <div class="bf-filters">
        ${filter('Funding', ['Self-funded', 'All plans'])}
        ${filter('Employees', ['500+', '1,000+', 'Any size'])}
        ${filter('Renewal', months)}
      </div>
      <button class="bf-action" data-matches></button>`,
  },
  {
    label: 'Responses',
    title: 'Designing how AI responds.',
    text: 'I designed 21 components for Agent replies. To decide what to prototype first, I sorted 200 real prompts by hand. Brokers asked for lists most often, so I started with the table.',
    evidence: `<figure class="bf-study">
      <figcaption>Top requests among questions about data</figcaption>
      <div>A list <span><i style="width:47%"></i></span><b>≈47%</b></div>
      <div>One record <span><i style="width:39%"></i></span><b>≈39%</b></div>
    </figure>`,
    status: 'Response prototype',
    example: `<label class="bf-prompt-picker">Try a different question
        <select aria-controls="bf-answer"></select>
      </label>
      <div id="bf-answer" aria-live="polite"></div>`,
  },
  {
    label: 'Autonomy',
    title: 'An agent that knows you.',
    text: 'I built the first Context Center prototype so brokers could describe their ideal client. Now I’m exploring how the Agent could use those preferences to flag renewals before a broker asks.',
    evidence: `<p class="bf-principle">The Agent shows why an account is worth a call and drafts a message. The broker decides what goes out.</p>`,
    status: 'Future concept',
    example: `<div class="bf-suggestion" aria-live="polite"></div>
      <div class="bf-controls">
        <button class="bf-action" aria-expanded="false" aria-controls="bf-draft">Review draft ${arrow}</button>
        <button class="bf-skip">Skip account</button>
      </div>`,
  },
]

export function agentStory() {
  return `<section class="bf-story" id="agent-story" aria-labelledby="agent-story-title">
    <div class="bf-inner">
      <div class="bf-story-head">
        <h2 id="agent-story-title">From FlowPilot <em>to Agent.</em></h2>
        <div class="bf-story-tabs" role="tablist" aria-label="Agent design decisions">
          ${scenes.map(({label}, i) => `<button role="tab" id="scene-tab-${i}" aria-controls="scene-${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${label}</button>`).join('')}
        </div>
      </div>
      ${scenes.map(({title, text, evidence, status, example}, i) => `<div class="bf-scene" role="tabpanel" id="scene-${i}" aria-labelledby="scene-tab-${i}" ${i ? 'hidden' : ''}>
        <div class="bf-explanation">
          <h3>${title}</h3>
          <p class="bf-copy">${text}</p>
          ${evidence}
        </div>
        <div class="bf-conversation">
          <div class="bf-conversation-head"><i class="bui-orb" aria-hidden="true"></i>${i ? 'Agent' : 'FlowPilot'}
            <span>${status}</span>
          </div>
          <div class="bf-turn">${example}</div>
        </div>
      </div>`).join('')}
    </div>
  </section>`
}

function bindTabs(story: HTMLElement) {
  const tabs = story.querySelectorAll<HTMLButtonElement>('[role="tab"]')
  const panels = story.querySelectorAll<HTMLElement>('[role="tabpanel"]')
  function show(index: number, focus = false) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(index === i))
      tab.tabIndex = index === i ? 0 : -1
      panels[i].hidden = index !== i
    })
    if (focus) tabs[index].focus({ preventScroll: true })
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => show(i)
    tab.onkeydown = event => {
      const keys: Record<string, number> = {
        ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i + tabs.length - 1) % tabs.length,
        Home: 0, End: tabs.length - 1,
      }
      if (!Object.hasOwn(keys, event.key)) return
      event.preventDefault()
      show(keys[event.key], true)
    }
  })
  return (index: number) => {
    show(index, true)
    if (tabs[index].getBoundingClientRect().top < 92) {
      story.querySelector('.bf-story-tabs')!.scrollIntoView({ block: 'start' })
    }
  }
}

function choices(records: Account[], expanded: boolean) {
  if (records.length > 25 && !expanded) {
    return `<div class="bf-total"><strong>${records.length}</strong> Indiana employers</div>
      <p class="bf-rule"><b>Why Search?</b> Above 25 options, I take brokers to the full table so they can compare companies side by side.</p>
      <button class="bf-action" data-expand>Open in Search ${arrow}</button>`
  }
  const compact = records.length <= 4
  const reason = compact
    ? '<b>Why buttons?</b> With up to four choices, I can keep every company visible and one click away.'
    : '<b>Why a list?</b> For 5 to 25 choices, I keep the list scrollable so brokers can scan renewal dates without leaving the conversation.'
  return `${expanded ? '<button class="bf-back" data-expand>← Back to Agent</button>' : `<p>Pick one of ${records.length} employers to see its profile.</p>`}
    <div class="bf-choices ${compact ? 'bf-buttons' : 'bf-list'} ${expanded ? 'bf-table' : ''}" data-lenis-prevent>
      ${expanded ? '<div><span>Employer</span><span>Staff</span><span>Renewal</span></div>' : ''}
      ${records.map(account => `<button data-account="${accounts.indexOf(account)}">${account.name}${expanded ? `<span>${account.size.toLocaleString('en-US')}</span>` : ''}${compact ? '' : `<span>${account.date}</span>`}</button>`).join('')}
    </div>
    ${expanded ? '' : `<p class="bf-rule">${reason}</p>`}`
}

function profile(account: Account) {
  return `<div class="bf-profile">
      <strong>${account.name}</strong>
      <p>${account.city}, IN · ${account.size.toLocaleString('en-US')} employees</p>
      <p>${account.date} renewal · Premiums up ${account.increase}%</p>
    </div>
    <p class="bf-rule"><b>Why a card?</b> For a single company, I put the renewal date and the change in premiums together so a broker can assess the opportunity at a glance.</p>
    <button class="bf-action" data-next>Explore a proactive reply ${arrow}</button>`
}

function suggestion(account: Account, skipped: number, context: string) {
  const current = account.prior * (1 + account.increase / 100)
  return `<p class="bf-recommendation">${account.name} renews on ${account.date}.</p>
    <p class="bf-evidence">${account.city}, IN · Medical premiums rose ${account.increase}%</p>
    <div class="bf-premiums">
      <b>Annual medical premiums</b>
      <p>Last year <span style="width:${100 * account.prior / current}%"></span><strong>${money.format(account.prior)}</strong></p>
      <p>This year <span></span><strong>${money.format(current)}</strong></p>
    </div>
    <div class="bf-draft" id="bf-draft" hidden>
      <b>${months[account.month]} renewal</b>
      <p>Hi, I saw that ${account.name} renews in ${months[account.month]}. Would it help to see how your plan costs compare with those of similar employers in Indiana?</p>
    </div>
    <p class="bf-context">${skipped ? `${skipped} skipped · <button data-undo>Undo last skip</button>` : context}</p>`
}

export function bindAgentStory() {
  const story = document.querySelector<HTMLElement>('#agent-story')!
  const advance = bindTabs(story)
  const [funding, size, renewal] = story.querySelectorAll<HTMLSelectElement>('.bf-filters select')
  const matches = story.querySelector<HTMLButtonElement>('[data-matches]')!
  const prompts = story.querySelector<HTMLSelectElement>('.bf-prompt-picker select')!
  const answer = story.querySelector<HTMLElement>('#bf-answer')!
  const preview = story.querySelector<HTMLButtonElement>('[aria-controls="bf-draft"]')!
  const skip = story.querySelector<HTMLButtonElement>('.bf-skip')!
  const proposal = story.querySelector<HTMLElement>('.bf-suggestion')!
  let results: Account[]
  let recommendations: Account[]
  let selected: Account
  let expanded = false
  let skipped = 0

  function setDraft(open: boolean) {
    proposal.querySelector<HTMLElement>('#bf-draft')!.hidden = !open
    proposal.querySelector<HTMLElement>('.bf-premiums')!.hidden = open
    preview.setAttribute('aria-expanded', String(open))
    preview.innerHTML = open ? 'Back to evidence' : `Review draft ${arrow}`
    skip.hidden = open || recommendations.length < 2
  }
  function recommend() {
    const account = recommendations[skipped]
    const context = results.includes(account)
      ? `Matches your search · Indiana · ${funding.value} · ${size.value}${size.selectedIndex === 2 ? '' : ' employees'} · ${renewal.value}`
      : `From your search for Indiana employers renewing in ${renewal.value}.`
    proposal.innerHTML = suggestion(account, skipped, context)
    setDraft(false)
    skip.textContent = skipped === recommendations.length - 1 ? 'Start over' : 'Skip account'
  }
  function respond() {
    const records = prompts.value === 'state' ? accounts : prompts.value === 'month'
      ? accounts.filter(account => account.month === renewal.selectedIndex) : results
    answer.innerHTML = prompts.value === 'profile' || records.length === 1
      ? profile(prompts.value === 'profile' ? selected : records[0]) : choices(records, expanded)
  }
  function choose(account: Account) {
    selected = account
    prompts.querySelector('[value="profile"]')!.textContent = `Summarize ${selected.name}.`
    skipped = 0
    const pool = results.includes(account) ? results : accounts.filter(item => item.month === account.month)
    recommendations = [account, ...pool.filter(item => item !== account)]
    recommend()
  }
  function search() {
    const minimum = [500, 1000, 0][size.selectedIndex]
    const selfFunded = funding.selectedIndex === 0
    results = accounts.filter(account => account.month === renewal.selectedIndex && account.size >= minimum && (!selfFunded || account.selfFunded))
    const month = months[renewal.selectedIndex]
    const count = results.length
    story.querySelector('.bf-query')!.textContent = `Find ${selfFunded ? 'self-funded ' : ''}Indiana employers${minimum ? ' with ' + size.value + ' employees' : ''} renewing in ${month}.`
    matches.innerHTML = `View ${count} ${count === 1 ? 'match' : 'matches'} ${arrow}`
    prompts.innerHTML = `<option value="matches">Show my ${count === 1 ? 'match' : count + ' matches'}.</option>
      <option value="month">Who renews in ${month} in Indiana?</option>
      <option value="state">Show all Indiana employers.</option>
      <option value="profile"></option>`
    expanded = false
    choose(results[0])
    respond()
  }
  funding.onchange = size.onchange = renewal.onchange = search
  matches.onclick = () => {
    prompts.value = 'matches'
    expanded = false
    respond()
    advance(1)
  }
  prompts.onchange = () => { expanded = false; respond() }
  answer.onclick = event => {
    const button = (event.target as HTMLElement).closest('button')
    if (!button) return
    if (button.hasAttribute('data-next')) {
      choose(prompts.value === 'profile' ? selected : results[0])
      return advance(2)
    }
    if (button.hasAttribute('data-expand')) expanded = !expanded
    if (button.dataset.account) {
      choose(accounts[Number(button.dataset.account)])
      prompts.value = 'profile'
      expanded = false
    }
    respond()
    prompts.focus({ preventScroll: true })
  }
  skip.onclick = () => { skipped = (skipped + 1) % recommendations.length; recommend() }
  proposal.onclick = event => {
    if (!(event.target as HTMLElement).hasAttribute('data-undo')) return
    skipped--
    recommend()
    skip.focus({ preventScroll: true })
  }
  preview.onclick = () => setDraft(preview.getAttribute('aria-expanded') === 'false')
  search()
}
