import './sofi.css'
import type { Shot } from './cases'

// The roles and handoffs describe the playbooks as of Dec 11, 2026.
// These are examples of the workflow, not transcripts or customer records.
const workflows = [
  {
    label: 'A video',
    steps: [
      ['Edna', 'Script', 'Writes the opening around a question people search for. Anton Ego checks the first line while Sofi can still change it.'],
      ['Remy', 'Edit', 'Takes Sofi’s footage, cuts the pauses and times captions, titles and sound effects to her voice. Sofi checks the Spanish before the final render.'],
      ['Anton Ego', 'Review', 'Compares what Sofi says with what’s on screen, second by second. He gives separate notes for TikTok and Instagram. Sofi picks the edits Remy makes.'],
    ],
  },
  {
    label: 'A trip',
    steps: [
      ['Roz', 'Inquiry', 'Checks new requests and puts the details in ClickUp so Sofi can see which families need a reply.'],
      ['Roz', 'Quote', 'Turns the options and prices Sofi supplies into a branded PDF. Only Sofi can set or change a price.'],
      ['Garraza', 'Client portal', 'Handles updates to the family’s trip in the portal, where they can check their plans before they leave.'],
    ],
  },
  {
    label: 'A guide',
    steps: [
      ['Zazú', 'News', 'Checks the Orlando sources Sofi trusts and flags changes that could make a guide go out of date.'],
      ['Abuela Tala & Burro', 'Park experts', 'Tala covers Disney and Burro covers Universal. They include dates and sources, and send Sofi the links when they can’t confirm an answer.'],
      ['Bruno', 'Website', 'Updates the guide in Sofi’s voice. He needs a second source for news and her approval of the wording before publishing.'],
    ],
  },
]

// Small role marks for the process diagram.
const marks: Record<string, string> = {
  Coordinator: 'M4 5h6v6H4zM14 3h6v6h-6zM14 15h6v6h-6zM10 8h2v10h2M12 8V6h2',
  Script: 'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4M4 5h6M4 9h3',
  Edit: 'M5 8v8M9 4v16M13 9v6M17 6v12M21 10v4',
  Review: 'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  Inquiry: 'M3 14l3-10h12l3 10v6H3zM3 14h5l2 3h4l2-3h5',
  Quote: 'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h4',
  'Client portal': 'M3 4h18v16H3zM3 9h18M9 9v11',
  News: 'M3 4h14v16H5q-2 0-2-2zM17 20h2q2 0 2-2V8M7 8h6M7 12h6M7 16h4',
  'Park experts': 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M16 8l-2 6-6 2 2-6z',
  Website: 'M2 5q6-2 10 1 4-3 10-1v15q-6-2-10 1-4-3-10-1zM12 6v15',
}

function step([name, role, action]: string[]) {
  return `<li><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${marks[role]}"/></svg>
    <div><h3>${name}</h3><span>${role}</span><p>${action}</p></div></li>`
}

// Each control group switches only the views in its own section.
function switcher(title: string, items: readonly { label: string }[]) {
  return `<div class="sf-options" role="group" aria-label="${title}">
    ${items.map(({ label }, i) => `<button type="button" aria-pressed="${i === 0}">${label}</button>`).join('')}
  </div>`
}

const inactive = (i: number) => i ? 'hidden' : ''

const coordinator = ['Lumière', 'Coordinator', 'Sofi asks Lumière in chat. He picks the agents for the job and passes their replies back in their own words.']

function team() {
  return `<section id="team" class="sf-team sf-wrap" data-sf-switch aria-labelledby="team-title">
    <div>
      <h2 id="team-title">One chat.<br><em>Ten agents.</em></h2>
      <p>Sofi chose the roles. I built her team in Claude Code and named the agents after Disney and Pixar characters. Each has a voice and a clear limit on what it can do alone. Pick a job to see who works on it.</p>
      ${switcher('Explore how the team works', workflows)}
    </div>
    <div class="sf-flow">
      <div aria-live="polite">
        ${workflows.map(({ steps }, i) => `<div data-view ${inactive(i)}>
          <ol>${step(coordinator)}${steps.map(step).join('')}</ol>
        </div>`).join('')}
      </div>
    </div>
  </section>`
}

// GA4 snapshot, 28 days ending Dec 10, 2026. form_submit users, not bookings
// or thank-you page views. Landing page and session source are separate breakdowns.
const submitted = 37
const starts = 69
const formLandings = 33
const insights = [
  {
    label: 'Quote form',
    title: 'Ask about the trip first.',
    text: 'I moved contact details to the end so families could start with the trip they had in mind. I tracked how many people started the form and how many sent a request.',
    metric: 'submitted the form',
    values: [['Submitted', submitted], ['Started only', starts - submitted]],
    note: '37 of 69 people submitted, compared with 39 of 87 (45%) in the previous 28 days. Both periods used the revised form.',
  },
  {
    label: 'First page',
    title: 'Where did requests start?',
    text: 'Of the 37 people who requested a quote, 33 landed directly on the form. To give guide readers a shorter path, I linked each guide to a form with the park already selected.',
    metric: 'landed on the form',
    values: [['Quote page', formLandings], ['Other pages', submitted - formLandings]],
    note: 'GA4 landing page for each visit that led to a request. The new guide links went live on Dec 11.',
  },
  {
    label: 'Sources',
    title: 'Search led the way.',
    text: 'Search accounted for over half of traffic in this breakdown, but only 2 of 37 quote requests. I added tracking for in-app browsers so Sofi can see which social channels bring families to the form.',
    metric: 'came from search',
    values: [['Search', 451], ['Direct', 348], ['Social and other', 49]],
    note: 'GA4 users by channel. Over the last 12 months, search brought 14,328 of 20,084 visitors (71%).',
  },
] as const

function dial(insight: typeof insights[number]) {
  const total = insight.values.reduce((sum, [, count]) => sum + count, 0)
  const main = insight.values[0][1]
  // Use one stroke per person for small groups and roughly 100 strokes for larger ones.
  const scale = total > 120 ? 100 / total : 1
  const ticks = insight.values.flatMap(([, count], group) => Array<number>(Math.round(count * scale)).fill(group))
  return `<div class="sf-dial">
    <svg viewBox="0 0 400 400" aria-hidden="true">
      ${ticks.map((group, i) => `<path class="sf-tone-${group}" d="M200 12v43" stroke-width="${ticks.length > 50 ? 8 : 15}" transform="rotate(${i * 360 / ticks.length} 200 200)"/>`).join('')}
    </svg>
    <div><strong>${Math.round(100 * main / total)}<small>%</small></strong><span>${insight.metric}</span></div>
  </div>`
}

function analytics() {
  return `<section id="analytics" class="sf-night" data-sf-switch aria-label="Quote analytics">
    <div class="sf-wrap">
      <div class="sf-caption">
        ${switcher('Quote analytics', insights)}
        <p class="sf-meta">Google Analytics · Nov 13 – Dec 10, 2026</p>
      </div>
      <div aria-live="polite">
        ${insights.map((insight, i) => `<div data-view class="sf-insight" ${inactive(i)}>
          <div><h2>${insight.title}</h2><p>${insight.text}</p></div>
          ${dial(insight)}
          <div>
            <ul>${insight.values.map(([label, count], j) => `<li><i class="sf-tone-${j}"></i>${label}<b>${count}</b></li>`).join('')}</ul>
            <p class="sf-meta">${insight.note}</p>
          </div>
        </div>`).join('')}
      </div>
    </div>
  </section>`
}

const growth = [
  ['2024', 'Sofi starts planning trips. The first families travel with her.'],
  ['Apr 2026', 'The site moves from Webflow to Astro, with 147 guides and a new quote form.'],
  ['Aug 2026', 'A portal where each family can check their trip before they leave.'],
  ['Nov 2026', 'Ten agents join her in one chat.'],
  ['Dec 2026', '199 pages of guides and more than 80 families.'],
]

function timeline() {
  return `<section class="sf-wrap sf-growth" aria-labelledby="growth-title">
    <div>
      <h2 id="growth-title">Built piece <em>by piece.</em></h2>
      <p>Sofi was answering the same questions in videos, guides and one quote at a time. Each piece I added took one of those questions off her plate.</p>
    </div>
    <ol>${growth.map(([date, text]) => `<li><b>${date}</b><p>${text}</p></li>`).join('')}</ol>
  </section>`
}

type Pin = { x: number; y: number }

function pinned(figure: string, pins: Pin[]) {
  const marks = pins.map(({ x, y }, i) => `<i class="sf-pin" style="left:${x}%;top:${y}%" aria-hidden="true">${i + 1}</i>`).join('')
  return figure.replace(/<img [^>]*>/, (image) => `<span class="sf-pinned">${image}${marks}</span>`)
}

function decisions(figure: (shot: Shot) => string) {
  return `<section class="sf-wrap sf-decision" aria-labelledby="guides-title">
    <div class="sf-decision-media">${pinned(figure({ src: 'work/sofi-guides.jpg', caption: 'A guide for every month of the year', kind: 'screen' }), [{ x: 2.6, y: 27 }])}</div>
    <div class="sf-decision-copy">
      <h2 id="guides-title">Answer once, <em>for everyone.</em></h2>
      <p>“When should we go to Disney?” “How much will it cost?” Sofi kept answering the same questions from families planning a trip. I turned her answers into guides by month and by park, written in her voice.</p>
      <ol class="sf-notes"><li>Each monthly guide covers weather, crowds, events and prices.</li></ol>
      <p class="sf-instead">Families searching Google for those answers can discover Sofi and request a quote. When someone asks her directly, she can send a link to the exact guide on her own site.</p>
      <p class="sf-result"><b>199</b> pages, and up to 75,100 Google search impressions in 28 days.</p>
    </div>
  </section>
  <section class="sf-wrap sf-decision sf-flip" aria-labelledby="quote-title">
    <div class="sf-decision-copy">
      <h2 id="quote-title">From the guide <em>to the quote.</em></h2>
      <p>I made the form pick up where the guide left off. A family reading about Disney in Orlando sees both choices filled in and can start planning the trip before sharing a phone number.</p>
      <p class="sf-result"><b>${Math.round(100 * submitted / starts)}%</b> of people who started the form submitted it.<br><span class="sf-nowrap">Nov 13 to Dec 10, 2026</span></p>
    </div>
    <figure class="sf-form" lang="es" role="img" aria-label="Primer paso del formulario de cotización, con Orlando y Disney World ya elegidos">
      <div class="sf-form-step">Paso 1 de 5</div>
      <h3>Tu destino</h3>
      <p>¿Tenés visa americana o ESTA, y pasaporte vigente?</p>
      <div class="sf-choice"><span>Sí</span><span>No</span></div>
      <p>¿A dónde querés viajar?</p>
      <div class="sf-choice">
        <span class="sf-selected">Orlando<small>Disney World y Universal Orlando</small></span>
        <span>California<small>Disneyland y Universal Hollywood</small></span>
      </div>
      <p>Destino deseado</p>
      <div class="sf-choice sf-parks">
        <span class="sf-selected">Solo Disney World Orlando</span>
        <span>Solo Universal Studios Florida</span>
        <span>Ambos</span>
      </div>
    </figure>
  </section>`
}

function next() {
  return `<section class="sf-wrap sf-next" aria-labelledby="sf-next-title">
    <h2 id="sf-next-title">What’s next.</h2>
    <p>I built the client portal and the admin panel Sofi uses to manage trips, payments and documents. Next, I want to make it easier for families to reach their trip from the website.</p>
    <p>For the second version of the site, I want to build a visual identity around Sofi’s own photos and the way she tells travel stories. Families who watch her videos should recognize her before they see her name.</p>
  </section>`
}

export function sofiStory(figure: (shot: Shot) => string) {
  return timeline() + decisions(figure) + team() + analytics() + next()
}

export function bindSofiStory() {
  document.querySelectorAll<HTMLElement>('[data-sf-switch]').forEach((group) => {
    const buttons = group.querySelectorAll('button')
    const views = group.querySelectorAll<HTMLElement>('[data-view]')
    buttons.forEach((button, index) => button.addEventListener('click', () => {
      buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)))
      views.forEach((view, i) => { view.hidden = i !== index })
    }))
  })
}
