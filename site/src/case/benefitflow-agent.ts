import './benefitflow-agent.css'

// Illustrative records shared across the three stages. No customer prompts or live actions.
const accounts = [
  { name: 'Sorrel Ridge Logistics', city: 'Fort Wayne', size: '1,846', date: 'Jul 1', prior: 7920000, current: 9380000 },
  { name: 'Clearwater Millworks', city: 'South Bend', size: '920', date: 'Jul 12', prior: 5000000, current: 5460000 },
  { name: 'Elm Grove Foods', city: 'Evansville', size: '715', date: 'Jul 23', prior: 2500000, current: 2670000 },
]

const scenes = [
  {
    label: 'First prompt',
    title: 'Where do I start?',
    text: 'I designed the original FlowPilot panel so brokers could describe an ideal client and see that request turn into editable search filters.',
    decision: 'At launch, 34% of sessions ended without a prompt. I built and shipped a welcome screen with tasks brokers could try in one click.',
  },
  {
    label: 'Results',
    title: 'What should an answer look like?',
    text: 'I sorted 200 real prompts by hand. Among the data questions, about 47% asked for a list and 39% for a single record.',
    decision: 'I prototyped those two views first. Brokers could scan a shortlist in the conversation, inspect one company or open a larger set in Search.',
  },
  {
    label: 'Next move',
    title: 'When should the Agent speak up?',
    text: 'I’m exploring how the Agent could use a broker’s territory and priorities to spot a renewal worth a call, even before the broker asks.',
    decision: 'I’d show the numbers behind the recommendation and offer a draft. The broker decides whether to send it.',
  },
]

const arrow = '<span aria-hidden="true">→</span>'

function example(i: number) {
  if (i === 0) return `
    <p class="bf-query">Find Indiana employers with 500+ employees renewing in July.</p>
    <p>I’ll search for employers with these filters.</p>
    <ul class="bf-criteria">
      <li>Location <b>Indiana</b></li>
      <li>Employees <b>500 or more</b></li>
      <li>Renewal month <b>July</b></li>
    </ul>
    <button class="bf-action" data-matches>View 3 matches ${arrow}</button>`
  if (i === 1) return `
    <p>Three employers match. Select one to see its renewal details.</p>
    <div class="bf-matches" role="group" aria-label="Matching employers">
      ${accounts.map((account, index) => `<button aria-pressed="${index === 0}">
        <span>${account.name}<small>${account.city} · ${account.size} employees</small></span>
        <span>${account.date}</span></button>`).join('')}
    </div>
    <p class="bf-finding" aria-live="polite"></p>
    <button class="bf-action" data-next>Explore the next step ${arrow}</button>`
  return `
    <div aria-live="polite">
      <p class="bf-recommendation"></p>
      <p class="bf-evidence"></p>
      <div class="bf-premiums">
        <b>Annual medical premiums</b>
        <p>Last year <span></span><strong></strong></p>
        <p>This year <span></span><strong></strong></p>
      </div>
      <div class="bf-draft" id="bf-draft" hidden>
        <b>July renewal</b>
        <p></p>
      </div>
    </div>
    <button class="bf-action" aria-expanded="false" aria-controls="bf-draft">Preview draft ${arrow}</button>`
}

export function agentStory() {
  return `<section class="bf-story" id="agent-story" aria-labelledby="agent-story-title">
    <div class="bf-inner">
      <div class="bf-story-head">
        <h2 id="agent-story-title">From FlowPilot <em>to Agent.</em></h2>
        <div class="bf-story-tabs" role="tablist" aria-label="Agent design decisions">
          ${scenes.map(({label}, i) => `<button role="tab" id="scene-tab-${i}" aria-controls="scene-${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${label}</button>`).join('')}
        </div>
      </div>
      ${scenes.map(({title, text, decision}, i) => `<div class="bf-scene" role="tabpanel" id="scene-${i}" aria-labelledby="scene-tab-${i}" ${i ? 'hidden' : ''}>
        <div class="bf-explanation">
          <h3>${title}</h3>
          <p class="bf-copy">${text}</p>
          <p class="bf-copy">${decision}</p>
        </div>
        <div class="bf-conversation">
          <div class="bf-conversation-head"><i class="bui-orb" aria-hidden="true"></i>${i ? 'Agent' : 'FlowPilot'}
            <span>${['Search example', 'Prototype', 'Future concept'][i]}</span>
          </div>
          <div class="bf-turn">${example(i)}</div>
        </div>
      </div>`).join('')}
    </div>
  </section>`
}

export function bindAgentStory() {
  const story = document.querySelector<HTMLElement>('#agent-story')!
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
      if (!(event.key in keys)) return
      event.preventDefault()
      show(keys[event.key], true)
    }
  })
  function advance(index: number) {
    show(index, true)
    if (tabs[index].getBoundingClientRect().top < 92) {
      story.querySelector('.bf-story-tabs')!.scrollIntoView({ block: 'start' })
    }
  }
  story.querySelector<HTMLButtonElement>('[data-matches]')!.onclick = () => advance(1)
  story.querySelector<HTMLButtonElement>('[data-next]')!.onclick = () => advance(2)

  const rows = story.querySelectorAll<HTMLButtonElement>('.bf-matches button')
  const chart = story.querySelector<HTMLElement>('.bf-premiums')!
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 })
  const draft = story.querySelector<HTMLElement>('.bf-draft')!
  const preview = story.querySelector<HTMLButtonElement>('[aria-controls="bf-draft"]')!
  function setDraft(open: boolean) {
    draft.hidden = !open
    chart.hidden = open
    preview.setAttribute('aria-expanded', String(open))
    preview.innerHTML = open ? 'Close draft' : `Preview draft ${arrow}`
  }
  function select(index: number) {
    const account = accounts[index]
    const change = ((account.current / account.prior - 1) * 100).toFixed(1) + '%'
    chart.querySelectorAll('p').forEach((bar, i) => {
      const amount = i ? account.current : account.prior
      bar.querySelector('span')!.style.width = (100 * amount / account.current) + '%'
      bar.querySelector('strong')!.textContent = money.format(amount)
    })
    rows.forEach((row, i) => row.setAttribute('aria-pressed', String(index === i)))
    story.querySelector('.bf-finding')!.textContent = `${account.name} renews on ${account.date}. Medical premiums rose ${change} this year.`
    story.querySelector('.bf-recommendation')!.textContent = `${account.name} renews in July. It’s worth a call.`
    story.querySelector('.bf-evidence')!.textContent = `${account.city}, IN  ·  ${account.date} renewal  ·  Premiums up ${change}`
    draft.querySelector('p')!.textContent = `Hi, I saw that ${account.name} renews in July. Would it help to see how your plan costs compare with those of similar employers in Indiana?`
    setDraft(false)
  }
  rows.forEach((row, i) => { row.onclick = () => select(i) })
  preview.onclick = () => setDraft(draft.hidden === true)
  select(0)
}
