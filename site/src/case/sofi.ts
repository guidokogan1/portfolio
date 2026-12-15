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
    detail: 'In a test cut, Sofi said “here are the prices” over eight seconds of street footage. I added a check for anything she promises to show that never appears.',
  },
  {
    label: 'A trip',
    steps: [
      ['Roz', 'Inquiry', 'Checks new requests and puts the details in ClickUp so Sofi can see which families need a reply.'],
      ['Roz', 'Quote', 'Turns the options and prices Sofi supplies into a branded PDF. Only Sofi can set or change a price.'],
      ['Garraza', 'Client portal', 'Handles updates to the family’s trip in the portal, where they can check their plans before they leave.'],
    ],
    detail: 'A quote used to mean rebuilding a layout in Canva. Now Sofi can describe the options in chat and get the PDF back in the same thread.',
  },
  {
    label: 'A guide',
    steps: [
      ['Zazú', 'News', 'Checks the Orlando sources Sofi trusts and flags changes that could make a guide go out of date.'],
      ['Abuela Tala & Burro', 'Park experts', 'Tala covers Disney and Burro covers Universal. They include dates and sources, and send Sofi the links when they can’t confirm an answer.'],
      ['Bruno', 'Website', 'Updates the guide in Sofi’s voice. He needs a second source for news and her approval of the wording before publishing.'],
    ],
    detail: 'On day one, two articles went live before Sofi saw the copy. I split “please update this” and “yes, publish it” into two separate decisions.',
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
        ${workflows.map(({ label, steps, detail }, i) => `<div data-view ${inactive(i)}>
          <p class="sf-count">${steps.length + 1} of the ten work on ${label.toLowerCase()}</p>
          <ol>${step(coordinator)}${steps.map(step).join('')}</ol><p class="sf-aside">${detail}</p>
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
    text: 'The biggest drop came at the first step. We were asking for a phone number before we’d even asked where the family wanted to go. I moved contact details to the end.',
    metric: 'submitted the form',
    values: [['Submitted', submitted], ['Started only', starts - submitted]],
    note: '37 of 69 people submitted, compared with 39 of 87 (45%) in the previous 28 days. Both periods used the revised form.',
  },
  {
    label: 'First page',
    title: 'Start where they land.',
    text: 'Of the 37 people who submitted, 33 started on the quote page. I wanted it to be just as easy for a reader to ask for a price from a guide, so I carried their park choice into the form.',
    metric: 'landed on the form',
    values: [['Quote page', formLandings], ['Other pages', submitted - formLandings]],
    note: 'GA4 landing page for each visit that led to a request. The new guide links went live on Dec 11.',
  },
  {
    label: 'Sources',
    title: 'Which app sent them?',
    text: 'GA4 labeled 28 of 37 requests as direct. Some apps hide the source of a visit. I added a check for Instagram, TikTok and Facebook browsers so Sofi can see which app sent someone, even when the link has no campaign tag.',
    metric: 'marked as direct',
    values: [['Direct', 28], ['Instagram', 7], ['Search', 2]],
    note: 'GA4 session source for people who submitted, before the tracking change. Search includes Google and Bing.',
  },
] as const

function dial(insight: typeof insights[number]) {
  const total = insight.values.reduce((sum, [, count]) => sum + count, 0)
  const main = insight.values[0][1]
  // Each radial stroke is one user. Keep an open gap between adjacent strokes.
  const ticks = insight.values.flatMap(([, count], group) => Array<number>(count).fill(group))
  return `<div class="sf-dial">
    <svg viewBox="0 0 400 400" aria-hidden="true">
      ${ticks.map((group, i) => `<path class="sf-tone-${group}" d="M200 12v43" stroke-width="${total > 50 ? 8 : 15}" transform="rotate(${i * 360 / total} 200 200)"/>`).join('')}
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

function pinned(figure: string, pins: Pin[], first = 1) {
  const marks = pins.map(({ x, y }, i) => `<i class="sf-pin" style="left:${x}%;top:${y}%" aria-hidden="true">${first + i}</i>`).join('')
  return figure.replace(/<img [^>]*>/, (image) => `<span class="sf-pinned">${image}${marks}</span>`)
}

function decisions(figure: (shot: Shot) => string) {
  return `<section class="sf-wrap sf-decision" aria-labelledby="guides-title">
    <div class="sf-decision-media">${pinned(figure({ src: 'work/sofi-guides.jpg', caption: 'A guide for every month of the year', kind: 'screen' }), [{ x: 2.6, y: 27 }])}</div>
    <div class="sf-decision-copy">
      <h2 id="guides-title">Answer once, <em>for everyone.</em></h2>
      <p>Families kept asking when to go, what it costs and what is worth it. I turned Sofi’s answers into guides by month and by park, written in her voice.</p>
      <ol class="sf-notes"><li>Each month says what to expect: weather, crowds, events and prices.</li></ol>
      <p class="sf-instead"><b>Instead of</b> answering the same question again in every message.</p>
      <p class="sf-result"><b>199</b> pages, and up to 75,100 Google search impressions in 28 days.</p>
    </div>
  </section>
  <section class="sf-wrap sf-decision sf-flip" aria-labelledby="quote-title">
    <div class="sf-decision-media sf-pair">
      ${pinned(figure({ src: 'work/sofi-guide-cta.jpg', caption: 'The end of a Disney guide', kind: 'screen' }), [{ x: 14, y: 64 }])}
      ${pinned(figure({ src: 'work/sofi-quote-phone.jpg', caption: 'Disney, already picked', kind: 'phone' }), [{ x: 96, y: 74 }], 2)}
    </div>
    <div class="sf-decision-copy">
      <h2 id="quote-title">From the guide <em>to the quote.</em></h2>
      <p>A family reading about Disney can ask for a price right there. The form opens with Orlando and Disney already picked, and asks about the trip before it asks for a phone number.</p>
      <ol class="sf-notes"><li>The button names the park the family was reading about.</li><li>The park is already chosen, so the first step is one tap.</li></ol>
      <p class="sf-instead"><b>Instead of</b> a blank form that started with contact details.</p>
      <p class="sf-result"><b>54%</b> of people who start the form send it, <span class="sf-nowrap">Nov 13 to Dec 10, 2026</span>.</p>
    </div>
  </section>`
}

function next() {
  return `<section class="sf-wrap sf-next" aria-labelledby="sf-next-title">
    <h2 id="sf-next-title">What’s next.</h2>
    <p>A second version of the portal, where Sofi manages every family’s trip, payments and documents in one place. It is in design now.</p>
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
