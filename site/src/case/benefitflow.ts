import type { Case } from './cases'
import { agentScreen, feedScreen, sidebarScreen } from './benefitflow-screens'
import './benefitflow.css'
import { agentStory, bindAgentStory } from './benefitflow-agent'

const shipped = [
  ['Jun 2026', 'The Agent’s welcome goes live'],
  ['Dec 2026', 'The sidebar and ⌘K search go live'],
  ['Dec 2026', 'The Opportunity Feed goes live'],
]

const feedNotes = [
  'The reason to call sits under the company name, in plain words.',
  'Fit and signal strength get their own columns, so a strong signal on a weaker fit still shows.',
  'The next step is one click away: draft the email from the row.',
]

const filters = [
  ['Carrier change', 'Any carrier change', 'A specific carrier', 'Cedarline Health'],
  ['Broker change', 'Any broker change', 'A specific broker', 'Vantry & Hale'],
  ['Medical carrier focus', 'Any favorite medical carrier', 'A specific medical carrier', 'Cedarline Health'],
  ['Ancillary carrier focus', 'Any favorite ancillary carrier', 'A specific ancillary carrier', 'Ostrander Dental'],
]

function liveControl() {
  return `<div class="bf-live" data-bf-live>
    <div class="bf-live-tabs" role="group" aria-label="Signal filters">
      ${filters.map(([name], i) => `<button type="button" aria-pressed="${i === 0}">${name}</button>`).join('')}
    </div>
    <fieldset class="bf-live-panel">
      <legend>${filters[0][0]}</legend>
      <label><input type="radio" name="bf-scope" value="any" checked><span>${filters[0][1]}</span></label>
      <label><input type="radio" name="bf-scope" value="specific"><span>${filters[0][2]}</span></label>
    </fieldset>
    <p class="bf-live-result" aria-live="polite">Filter: <span class="bf-chip">${filters[0][1]} &nbsp;×</span></p>
  </div>`
}

const examples = [
  {
    name: 'Components',
    title: 'A tag, a badge or a chip?',
    text: 'Use a tag for a category, a badge for a status and a chip for a value the user picked. The shape tells you what you can do with it.',
    sample: '<span class="bf-tag">Medical</span><span class="bf-badge">Synced</span><span class="bf-chip">Indiana &nbsp;×</span>',
  },
  {
    name: 'Writing',
    title: 'Name the condition.',
    text: 'A filter has to make sense after the menu closes. A broker looking for companies that switched brokers should be able to read the selection on its own.',
    sample: '<s>Has this signal</s><span aria-hidden="true">→</span><span class="bf-chip">Any broker change &nbsp;×</span>',
  },
  {
    name: 'States',
    title: 'Keep the section in place.',
    text: 'If a company has no contacts, keep the heading and explain what’s missing. A blank space leaves people guessing whether the page finished loading.',
    sample: '<span class="bf-empty"><b>Key contacts</b>No contacts found for this company.</span>',
  },
]

function handbook() {
  return `<div class="bf-book">
    <div class="bf-index" role="group" aria-label="Handbook examples">
      ${examples.map(({name}, i) => `<button aria-pressed="${i === 0}" aria-controls="bf-rule">${name}</button>`).join('')}
    </div>
    <div id="bf-rule" aria-live="polite">
      ${examples.map(({title, text, sample}, i) => `<article ${i ? 'hidden' : ''}>
        <h3>${title}</h3><p>${text}</p><div class="bf-sample">${sample}</div>
      </article>`).join('')}
    </div>
  </div>`
}

function enlargeable(label: string, content: string) {
  return `<button class="bf-figure" aria-label="Enlarge ${label}" data-caption="${label}" aria-haspopup="dialog">
    <span class="bf-canvas" aria-hidden="true">${content}</span>
    <svg class="bf-expand" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg>
  </button>`
}

export function benefitFlowStory(story: Case) {
  return `<div class="bf-case">
    <header class="bf-head bf-inner bf-split">
      <div>
        <p class="case-meta"><span>Senior Product Designer</span><span>2025 – now</span></p>
        <h1>BenefitFlow</h1>
      </div>
      <p class="bf-copy">${story.intro}</p>
    </header>
    <ul class="bf-shipped bf-inner" aria-label="Shipped to customers">
      ${shipped.map(([date, what]) => `<li><b>${date}</b><span>${what}</span></li>`).join('')}
    </ul>

    <section class="bf-inner" id="feed" aria-labelledby="feed-title">
      <div class="bf-cover">${enlargeable('Opportunity Feed', feedScreen())}</div>
      <div class="bf-caption bf-split">
        <div><h2 id="feed-title">The <em>feed.</em></h2><small>${story.note}</small></div>
        <div>
          <p class="bf-copy">${story.problem} ${story.did[0]}</p>
          <ol class="bf-notes">${feedNotes.map(note => `<li>${note}</li>`).join('')}</ol>
          <p class="bf-instead"><b>Instead of</b> one blended score that hid why an account ranked high.</p>
        </div>
      </div>
    </section>

    <section class="bf-studies bf-inner" aria-label="Navigation and AI design">
      <article>
        <div class="bf-detail" aria-hidden="true">${sidebarScreen()}</div>
        <h2>The sidebar.</h2><p class="bf-copy">${story.did[1]}</p>
        <p class="bf-copy">I moved Learning out of a menu and into the sidebar so brokers can find help while they work. The same layout gives new tools a clear place to go.</p>
      </article>
      <article>
        <div class="bf-detail" aria-hidden="true">${agentScreen()}</div>
        <h2>The Agent.</h2><p class="bf-copy">${story.did[2]}</p>
        <p class="bf-copy">I kept the conversation beside the account so brokers can check the details while they work.</p>
        <a class="bf-story-link" href="#agent-story">Explore how the Agent evolved ↓</a>
      </article>
    </section>

    <section class="bf-inner bf-split bf-system" id="system" aria-labelledby="system-title">
      <div>
        <h2 id="system-title">The design <em>system.</em></h2>
        <p class="bf-copy">I build prototypes with the same React components we ship. Engineers can open a specific state, try the interaction and check it against the acceptance criteria I write.</p>
        <p class="bf-copy">When a customer needed to find every company that switched brokers, I added an “any change” option. I built the control once and reused it across four filters. Try it.</p>
      </div>
      ${liveControl()}
    </section>

    <section class="bf-inner bf-split bf-handbook" id="handbook" aria-labelledby="book-title">
      <div>
        <h2 id="book-title">The design <em>handbook.</em></h2>
        <p class="bf-copy">I wrote a handbook for the decisions that kept coming up in review. Which component fits? What should the label say? What happens when there’s no data?</p>
        <p class="bf-copy">I turned those rules into Claude skills in the product repository. Engineers can use them while they code. When we settle a new pattern, I update the examples alongside the components.</p>
      </div>
      ${handbook()}
    </section>

    ${agentStory()}

    <section class="bf-lab" id="agents" aria-labelledby="agent-title">
      <div class="bf-inner">
        <div class="bf-split">
          <div>
            <h2 id="agent-title">My own team <em>of agents.</em></h2>
            <p class="bf-copy">I built a team of AI agents to work with me. I set the direction, try the prototypes and decide what’s ready to ship.</p>
          </div>
          <div class="bf-roles">
            <article><h3>Alfred</h3><p>I brief Alfred in Spanish. He sorts incoming requests and sends each one to the right project.</p></article>
            <article><h3>Project offices</h3><p>Each project has its own Claude session with a brief, past decisions and a working prototype. I can pick up where I left off.</p></article>
            <article><h3>Seven critics</h3><p>Before a screen goes to review, seven AI critics read it, each through one lens: the user, patterns, layout, copy, the design system, front-end code and data. I decide which findings matter.</p></article>
          </div>
        </div>
        <div class="bf-lesson">
          <h3>Design questions, <em>right in Slack.</em></h3>
          <div>
            <p class="bf-copy">I built a Slack channel where I can share a screen and ask my agents questions like “Would a broker know what to do next?” I use my corrections to teach them how I make design decisions at BenefitFlow.</p>
            <p class="bf-copy">My goal is for anyone at the company to ask them in any channel. Eventually, I’d like them to spot when a design decision needs a second look and speak up on their own.</p>
          </div>
        </div>
      </div>
    </section>

    <dialog class="bf-viewer" data-lenis-prevent aria-labelledby="bf-caption">
      <div><span id="bf-caption"></span><button aria-pressed="false">Zoom in</button>
        <button aria-label="Close preview" autofocus>×</button></div>
      <div class="bf-scroll" tabindex="0"></div>
    </dialog>
  </div>`
}

function bindLiveControl() {
  const live = document.querySelector<HTMLElement>('[data-bf-live]')
  if (!live) return
  const tabs = live.querySelectorAll<HTMLButtonElement>('.bf-live-tabs button')
  const legend = live.querySelector('legend')!
  const options = live.querySelectorAll<HTMLInputElement>('input')
  const labels = live.querySelectorAll<HTMLSpanElement>('label span')
  const chip = live.querySelector('.bf-chip')!
  let active = 0
  const render = () => {
    const [name, any, specific, example] = filters[active]
    legend.textContent = name
    labels[0].textContent = any
    labels[1].textContent = specific
    chip.innerHTML = `${options[0].checked ? any : `${specific}: ${example}`} &nbsp;×`
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === active)))
  }
  tabs.forEach((tab, i) => { tab.onclick = () => { active = i; render() } })
  options.forEach(option => { option.onchange = render })
}

export function bindBenefitFlow() {
  bindLiveControl()
  bindAgentStory()
  const buttons = document.querySelectorAll<HTMLButtonElement>('.bf-index button')
  const rules = document.querySelectorAll<HTMLElement>('#bf-rule article')
  buttons.forEach((button, i) => {
    button.onclick = () => {
      buttons.forEach((item, j) => {
        item.setAttribute('aria-pressed', String(i === j))
        rules[j].hidden = i !== j
      })
    }
  })

  const dialog = document.querySelector<HTMLDialogElement>('.bf-viewer')!
  const scroll = dialog.querySelector<HTMLElement>('.bf-scroll')!
  const [zoom, close] = dialog.querySelectorAll('button')
  function setZoom(enlarged: boolean) {
    zoom.textContent = enlarged ? 'Fit screen' : 'Zoom in'
    zoom.setAttribute('aria-pressed', String(enlarged))
    scroll.classList.toggle('bf-enlarged', enlarged)
    scroll.scrollTo(0, 0)
  }
  document.querySelectorAll<HTMLButtonElement>('.bf-figure').forEach(button => {
    button.onclick = () => {
      dialog.querySelector('#bf-caption')!.textContent = button.dataset.caption!
      scroll.replaceChildren(button.querySelector('.bf-canvas')!.cloneNode(true))
      dialog.showModal()
      setZoom(false)
    }
  })
  zoom.onclick = () => setZoom(!scroll.classList.contains('bf-enlarged'))
  close.onclick = () => dialog.close()
  dialog.onclick = e => { if (e.target === dialog) dialog.close() }
}
