import './sofi.css'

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

function team() {
  return `<section id="team" class="sf-team sf-wrap" data-sf-switch aria-labelledby="team-title">
    <div>
      <h2 id="team-title">One chat.<br><em>Ten agents.</em></h2>
      <p>Sofi chose the roles. I built her team in Claude Code and named the agents after Disney and Pixar characters. Each has a voice and a clear limit on what it can do alone.</p>
      ${switcher('Explore how the team works', workflows)}
    </div>
    <div class="sf-flow">
      <ol>${step(['Lumière', 'Coordinator', 'Sofi asks Lumière in chat. He picks the agents for the job and passes their replies back in their own words.'])}</ol>
      <div aria-live="polite">
        ${workflows.map(({ steps, detail }, i) => `<div data-view ${inactive(i)}>
          <ol>${steps.map(step).join('')}</ol><p class="sf-aside">${detail}</p>
        </div>`).join('')}
      </div>
    </div>
  </section>`
}

// TikTok Studio, Dec 7, 2026. Share of viewers still watching at 2 and 5 seconds.
const videos = [
  { name: 'Magic Kingdom', retention: [61, 47] },
  { name: 'Monsters Unchained', retention: [27, 12] },
  { name: 'December guide', retention: [36, 15] },
  { name: 'Crowd calendar', retention: [36, 19] },
]

function video() {
  const checkpoints = [{ label: '2 sec' }, { label: '5 sec' }]
  return `<section class="sf-video sf-wrap" aria-labelledby="video-title">
    <div>
      <h2 id="video-title">The first two seconds.</h2>
      <p>Remy’s first two videos opened on a title card. Two seconds in, each had just 36% of viewers left. For the next test, I changed Remy’s instructions. Open with a question and put it on screen the moment Sofi starts speaking.</p>
    </div>
    <div data-sf-switch>
      <div class="sf-caption"><h3>Still watching</h3>${switcher('Watch time', checkpoints)}</div>
      <div aria-live="polite">${checkpoints.map(({ label }, i) => `<div data-view ${inactive(i)} aria-label="Viewer retention at ${label}">
        ${videos.map(({ name, retention }, index) => `<div class="sf-track ${index >= 2 ? 'sf-remy' : ''}">
          <span>${name}</span><i aria-hidden="true" style="--value:${retention[i]}%"></i><b>${retention[i]}%</b>
        </div>`).join('')}
      </div>`).join('')}</div>
      <p class="sf-meta">TikTok Studio · Dec 7, 2026 · Remy edited the last two videos.</p>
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

// GA4 calendar months (Dec 4 report). GSC dates are report dates, not buckets.
const months = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']
const monthlyUsers = [98, 84, 92, 82, 62, 50, 43]
const reports = ['Nov 14', 'Nov 26', 'Dec 4', 'Dec 11']
const search = [
  { label: 'Clicks', values: [652, 533, 434, 313] },
  { label: 'Impressions', values: [75100, 63800, 53500, 45000] },
]

function bars(labels: string[], values: number[]) {
  const max = Math.max(...values)
  return `<ol class="sf-bars">${values.map((n, i) => `<li>
    <b>${n >= 1000 ? (n / 1000).toFixed(1) + 'k' : n}</b>
    <i aria-hidden="true" style="--value:${n * 100 / max}%"></i>${labels[i]}
  </li>`).join('')}</ol>`
}

function trends() {
  return `<section class="sf-wrap sf-trends" aria-label="Traffic and demand">
    <div>
      <div class="sf-caption"><h3>Quote requests</h3></div>
      ${bars(months, monthlyUsers)}
      <p class="sf-meta">Google Analytics · Users who submitted the form each month, May–November 2026.</p>
    </div>
    <div data-sf-switch>
      <div class="sf-caption"><h3>Google Search</h3>${switcher('Search metric', search)}</div>
      <div aria-live="polite">${search.map(({ values, label }, i) => `<div data-view ${inactive(i)} aria-label="${label}">${bars(reports, values)}</div>`).join('')}</div>
      <p class="sf-meta">Search Console · Each 2026 report covers the previous 28 days. The periods overlap.</p>
    </div>
    <div class="sf-takeaway">
      <h3>Do the guides bring in families?</h3>
      <p>In the 28 days through Dec 10, organic search brought 556 visits and just two people who requested a quote. I tagged the links in each type of guide so I could follow a reader from the article to the completed form.</p>
    </div>
  </section>`
}

export function sofiStory() {
  return team() + video() + analytics() + trends()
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
