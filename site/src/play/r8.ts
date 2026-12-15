import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import './play.css'
import './r7.css'
import './r8.css'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { symbols } from './symbols'
import type { Shape } from './materials'
import { runWhileVisible, smoothScroll } from './common'
import { email, linkedin } from '../cv/resume'
import { buildCode, day, moves, projects, review, sofiCode, story } from './content8'
import claudeIcon from './icons/claude.svg?raw'
import cursorIcon from './icons/cursor.svg?raw'
import figmaIcon from './icons/figma.svg?raw'
import githubIcon from './icons/github.svg?raw'
import vercelIcon from './icons/vercel.svg?raw'

export type Section = 'statement' | 'zoom' | 'system' | 'story' | 'transform' | 'index' | 'stack' | 'rail' | 'day' | 'screen' | 'moves' | 'contact'

type Hero = { lines: [string, string]; sub: string }

const icons: Record<string, string> = { claude: claudeIcon, cursor: cursorIcon, figma: figmaIcon, github: githubIcon, vercel: vercelIcon }
const toolNames: Record<string, string> = { claude: 'Claude', cursor: 'Cursor', figma: 'Figma', github: 'GitHub', vercel: 'Vercel' }

const mobile = window.matchMedia('(max-width: 760px)').matches

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

type Placement = { fraction: number; x: number; y: number }

const letterFont = '"IBM Plex Sans"'

const heroPlacement: Placement = mobile ? { fraction: 1.12, x: 0, y: 0.17 } : { fraction: 0.52, x: 0.17, y: 0.07 }

function lettersHomes(viewWidth: number, viewHeight: number, step: number, placement = heroPlacement) {
  const width = 520
  const height = 260
  const sample = document.createElement('canvas')
  sample.width = width
  sample.height = height
  const context = sample.getContext('2d')!
  context.font = `600 250px ${letterFont}, sans-serif`
  context.textBaseline = 'middle'
  const gWidth = context.measureText('G').width
  const gap = 14
  const total = gWidth + gap + context.measureText('K').width
  const start = (width - total) / 2
  context.fillText('G', start, height / 2 + 8)
  context.fillText('K', start + gWidth + gap, height / 2 + 8)
  const pixels = context.getImageData(0, 0, width, height).data
  const worldWidth = viewWidth * placement.fraction
  const worldHeight = worldWidth * (height / width)
  const split = start + gWidth + gap / 2
  const left: THREE.Vector3[] = []
  const right: THREE.Vector3[] = []
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      if (pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] < 140) continue
      const point = new THREE.Vector3(viewWidth * placement.x + (x / width - 0.5) * worldWidth, (0.5 - y / height) * worldHeight + viewHeight * placement.y, 0)
      ;(x < split ? left : right).push(point)
    }
  }
  return { left, right }
}

function loopOrder(seconds: number) {
  const period = 13
  const phase = seconds % period
  if (phase < 4.5) return 0
  if (phase < 6) return (phase - 4.5) / 1.5
  if (phase < 10.5) return 1
  if (phase < 11.5) return 1 - (phase - 10.5)
  return 0
}

type Engine = { step: (time: number) => void; rescatter: () => void; state: { order: number } }

async function engine(canvas: HTMLCanvasElement, shapes: Shape[], homes: THREE.Vector3[], cameraZ: number): Promise<Engine> {
  const background = '#e2e5e9'
  if (mobile) {
    const { createSwarm } = await import('./swarm')
    const pieces = shapes.map((shape) => {
      const mesh = shape.object() as THREE.Mesh
      return { geometry: mesh.geometry, material: mesh.material as THREE.Material }
    })
    return createSwarm({ canvas, background, pieces, homes, scale: [0.2, 0.22], cameraZ })
  }
  const { createStage } = await import('./stage')
  return createStage({ canvas, background, shapes, count: homes.length, scale: [0.27, 0.29], mode: 'swarm', cameraZ, homes })
}

async function hero(section: HTMLElement, copy: Hero) {
  section.innerHTML = `<canvas class="scene"></canvas><div class="hero-copy"><h1><span class="line"><span>${copy.lines[0]}</span></span><span class="line"><span>${copy.lines[1]}</span></span></h1><p class="hold"><b></b>${mobile ? 'Touch and hold to sign' : copy.sub}</p></div>`
  await document.fonts.ready
  await document.fonts.load(`600 250px ${letterFont}`)
  const canvas = section.querySelector<HTMLCanvasElement>('.scene')!
  const dark = await symbols({}, ['#0b0c10'])
  const blue = await symbols({}, ['#3d7fe0'])
  const cameraZ = 15
  const viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(16)) * cameraZ
  const viewWidth = viewHeight * (canvas.clientWidth / canvas.clientHeight)
  const { left, right } = lettersHomes(viewWidth, viewHeight, mobile ? 19 : 15)
  const count = left.length + right.length
  const homes: THREE.Vector3[] = []
  const shuffle = (list: THREE.Vector3[]) => list.sort(() => Math.random() - 0.5)
  shuffle(left)
  shuffle(right)
  const set = dark.length
  for (let index = 0; index < count; index++) {
    const wantsLeft = index % (set * 2) < set
    homes.push((wantsLeft ? left.pop() : right.pop()) ?? left.pop() ?? right.pop()!)
  }
  const stage = await engine(canvas, [...dark, ...blue], homes, cameraZ)
  const control = { held: false, scrolled: 0, start: performance.now(), wasOrdered: false, timer: 0 }
  section.addEventListener('pointerdown', () => {
    window.clearTimeout(control.timer)
    control.timer = window.setTimeout(() => (control.held = true), mobile ? 220 : 0)
  })
  const letGo = () => {
    window.clearTimeout(control.timer)
    control.held = false
  }
  window.addEventListener('pointerup', letGo)
  window.addEventListener('pointercancel', letGo)
  ScrollTrigger.create({ trigger: section, start: 'top top', end: 'bottom top', onUpdate: (self) => (control.scrolled = Math.min(1, self.progress * 2.4)) })
  runWhileVisible(canvas, (time) => {
    const auto = loopOrder((performance.now() - control.start) / 1000 + 3.4)
    const target = Math.max(control.held ? 1 : 0, control.scrolled, auto)
    stage.state.order += (target - stage.state.order) * (1 - Math.pow(0.95, gsap.ticker.deltaRatio(60)))
    const ordered = stage.state.order > 0.6
    if (control.wasOrdered && stage.state.order < 0.2) {
      stage.rescatter()
      control.wasOrdered = false
    }
    if (ordered) control.wasOrdered = true
    section.classList.toggle('ordered', ordered)
    stage.step(time)
  })
  gsap.from(section.querySelectorAll('.line > span'), { yPercent: 100, duration: 1.8, ease: 'expo.out', stagger: 0.14, delay: 0.3 })
  gsap.from(section.querySelector('.hold'), { opacity: 0, duration: 1.6, delay: 1.2, ease: 'power2.out' })
}

function heading(title: string, kicker?: string) {
  return `<header class="section-head"><h2><span class="line"><span>${title}</span></span></h2>${kicker ? `<p>${kicker}</p>` : ''}</header>`
}

function statementSection(text: string) {
  const glued = text.replace(/<em>(.*?)<\/em>/g, (_, inner: string) => `<em>${inner.replace(/ /g, '\u00a0')}</em>`)
  const words = glued.split(' ')
  const lastPair = words.splice(-2).join('\u00a0')
  return `<p class="statement">${[...words, lastPair].map((word) => `<span class="word">${word}</span>`).join(' ')}</p>`
}

function zoomSection() {
  const words = ['Products', 'Websites', 'Design systems']
  const layers = words.map((word) => `<span class="zoom-word">${word}</span>`).join('')
  return `<div class="zoom-pin" aria-label="Products, websites and design systems">${layers}</div>`
}

function storySection() {
  return `<p class="story-text">${story}</p>`
}

function transformSection() {
  const lines = sofiCode.split('\n').map((line) => `<span>${escape(line) || '&nbsp;'}</span>`).join('')
  return `<div class="transform-pin">
    <div class="transform-copy"><h2><span class="line"><span>The same eye,</span></span><span class="line"><span>in <em>code.</em></span></span></h2><p>What I design is what goes live. Drag the scroll and the screen turns into the code that runs it.</p></div>
    <div class="transform-stage">
      <img src="work/sofi-1.jpg" alt="Explorando con Sofi" />
      <pre class="code"><code>${lines}</code></pre>
      <i class="divider"></i>
    </div>
  </div>`
}

function tag(project: (typeof projects)[number]) {
  return project.built ? '<i class="tag built">Designed and built</i>' : '<i class="tag">Designed</i>'
}

function indexSection() {
  const rows = projects
    .map(
      (project, index) => `<li class="index-row" data-image="${project.image}" data-index="${index}">
        <span class="index-number">${String(index + 1).padStart(2, '0')}</span>
        <h3>${project.title}</h3>
        <span class="index-role">${project.role}</span>
        ${tag(project)}
        <span class="index-year">${project.year}</span>
        <figure class="row-shot"><img src="${project.mobile ?? project.image}" alt="${project.title}" loading="lazy" /></figure>
      </li>`,
    )
    .join('')
  return `${heading('Selected <em>work.</em>', 'Products I designed, and the ones I also built and shipped.')}<ul class="index-list">${rows}</ul><figure class="preview" aria-hidden="true"><img alt="" /></figure>`
}

function stackSection() {
  const panels = projects
    .map(
      (project, index) => `<article class="stack-panel" style="--depth:${index}">
        <div class="stack-frame${project.mobile ? ' has-mobile' : ''}"><picture>${project.mobile ? `<source media="(max-width: 760px)" srcset="${project.mobile}" />` : ''}<img src="${project.image}" alt="${project.title}" loading="lazy" /></picture></div>
        <div class="stack-caption"><span>${String(index + 1).padStart(2, '0')}</span><h3>${project.title}</h3><p>${project.role} · ${project.year}</p>${tag(project)}</div>
      </article>`,
    )
    .join('')
  return `${heading('Selected <em>work.</em>', 'Products I designed, and the ones I also built and shipped.')}<div class="stack-list">${panels}</div>`
}

function builtList() {
  const titles = projects.filter((project) => project.built).map((project) => project.title)
  return titles.length > 1 ? `${titles.slice(0, -1).join(', ')} and ${titles.at(-1)}` : titles.join('')
}

function railSection() {
  const panels = projects
    .map(
      (project) => `<a class="rail-panel" href="case.html?p=${project.slug}">
        <div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>${project.url ?? project.title.toLowerCase().replace(/\s/g, '') + '.com'}</span></div><img src="${project.image}" alt="${project.title}" loading="lazy" /></div>
        <div class="rail-caption"><h3>${project.title}</h3><p>${project.role}</p><p>${project.year}</p><span class="rail-more">See the work</span></div>
      </a>`,
    )
    .join('')
  return `<div class="rail-pin"><div class="rail-track"><div class="rail-head"><h2><span class="line"><span>Work</span></span></h2><p>Mostly for US startups. ${builtList()} I also built and shipped.</p></div>${panels}</div></div>`
}

function systemSection() {
  return `<figure class="system-shot">
    <img src="work/benefitflow-6.jpg" alt="BenefitFlow design system page with buttons, fields, tags, navigation and colors" loading="lazy" />
    <figcaption>The BenefitFlow design system I own, with the same components I prototype with and ship alongside our engineers.</figcaption>
  </figure>`
}

function toolChips(tools: string[]) {
  return tools.map((tool) => `<span class="tool">${icons[tool]}${toolNames[tool]}</span>`).join('')
}

function daySection() {
  const lines = day.map((line) => `<li class="log-line ${line.kind}"><time>${line.time}</time><b>${line.who}</b><span>${escape(line.text)}</span></li>`).join('')
  const steps = moves.map((move) => `<li class="day-move"><span>${move.number}</span><h3>${move.title}</h3><p>${move.text}</p><div class="tools">${toolChips(move.tools)}</div></li>`).join('')
  return `<div class="day-pin">
    <div class="day-copy"><h2><span class="line"><span>How I</span></span><span class="line"><span><em>work.</em></span></span></h2><ol class="day-moves">${steps}</ol></div>
    <div class="day-log"><header><span>A morning, from brief to live · illustrative</span><i></i></header><ol>${lines}</ol></div>
  </div>`
}

function mock(layout: 'center' | 'split' | 'grid' | 'phone', extra = '') {
  return `<div class="ui ui-${layout}${extra}"><i class="ui-nav"><b></b><b></b><b></b></i><div class="ui-copy"><i class="ui-title"></i><i class="ui-title short"></i><i class="ui-text"></i><i class="ui-text short"></i><i class="ui-button"></i></div><i class="ui-media"><b></b><s></s></i><div class="ui-cards"><i></i><i></i><i></i></div></div>`
}

function screenSection() {
  const steps = moves.map((move, index) => `<li class="screen-step" data-step="${index}"><span>${move.number}<i> / ${String(moves.length).padStart(2, '0')}</i></span><div><h3>${move.title}</h3><p>${move.text}</p><div class="tools">${toolChips(move.tools)}</div></div></li>`).join('')
  const codeLines = buildCode.split('\n').map((line, index) => `<span style="--line:${(index * 0.1).toFixed(2)}">${escape(line) || '&nbsp;'}</span>`).join('')
  const pins = review.map((pin, index) => `<div class="pin" style="left:${pin.x * 100}%;top:${pin.y * 100}%"><b>${index + 1}</b><p><strong>${pin.who}</strong>${pin.text}</p></div>`).join('')
  const chips = [
    ['#0b0c10', 'Ink'],
    ['#3d7fe0', 'Sky'],
    ['#f4f5f7', 'Paper'],
    ['#c9ced8', 'Mist'],
  ]
  return `<div class="screen-pin">
    <div class="screen-copy"><h2><span class="line"><span>Piece</span></span><span class="line"><span>by <em>piece.</em></span></span></h2><ol>${steps}</ol></div>
    <div class="screen-stage">
      <div class="layer shape">
        <div class="board">
          <div class="chips">${chips.map(([color, name]) => `<span style="--chip:${color}"><i></i>${name}</span>`).join('')}</div>
          <div class="type-pair"><em>Aa</em><b>Aa</b></div>
          <div class="grid-sample">${'<i></i>'.repeat(6)}</div>
          <div class="forms"><i class="circle"></i><i class="square"></i><i class="bar"></i></div>
          <p class="note">Calm. Precise.<br />One accent.</p>
        </div>
      </div>
      <div class="layer explore">${(['center', 'split', 'grid'] as const).map((layout, index) => `<figure class="option${index === 1 ? ' picked' : ''}">${mock(layout)}<figcaption>Direction ${'ABC'[index]}${index === 1 ? ' · picked' : ''}</figcaption></figure>`).join('')}</div>
      <div class="layer build"><pre class="code"><code>${codeLines}</code></pre><div class="render">${mock('split', ' assemble')}</div></div>
      <div class="layer check"><div class="frame">${mock('split')}</div>${pins}</div>
      <div class="layer ship"><div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>your-product.com</span><em class="live-pill">Live</em></div>${mock('split')}</div><div class="device">${mock('phone')}</div><div class="usage"><span>People using it</span><svg viewBox="0 0 120 44" aria-hidden="true"><path d="M2 40 C 20 38, 28 30, 44 30 S 70 18, 84 16 S 108 6, 118 4" /></svg></div></div>
    </div>
  </div>`
}

function movesSection() {
  const columns = moves.map((move) => `<li class="move"><span>${move.number}</span><h3>${move.title}</h3><p>${move.text}</p><div class="tools">${toolChips(move.tools)}</div></li>`).join('')
  return `${heading('How I <em>work.</em>', 'Every day, with a small team of AI agents. I decide; they build, check and ship with me.')}<ol class="move-list">${columns}</ol>`
}

function contactSection() {
  return `<div class="contact"><h2><span class="line"><span>Let's make something</span></span><span class="line"><span>feel right.</span></span></h2><a class="pill light big" href="mailto:${email}">${email}</a><nav class="contact-links">${linkedin ? `<a href="${linkedin}" target="_blank" rel="noopener">LinkedIn</a>` : ''}<a href="cv.html">Résumé</a></nav><p>I designed and built this site too.</p></div>`
}

function indexAccordion(list: HTMLElement) {
  const rows = list.querySelectorAll<HTMLElement>('.index-row')
  rows[0]?.classList.add('open')
  rows.forEach((row) =>
    row.addEventListener('click', () => {
      const opening = !row.classList.contains('open')
      rows.forEach((other) => other.classList.remove('open'))
      row.classList.toggle('open', opening)
      window.setTimeout(() => ScrollTrigger.refresh(), 520)
    }),
  )
}

function indexPreview() {
  const list = document.querySelector<HTMLElement>('.index-list')
  const preview = document.querySelector<HTMLElement>('.preview')
  if (!list || !preview) return
  if (mobile) {
    indexAccordion(list)
    return
  }
  const image = preview.querySelector('img')!
  const position = { x: 0, y: 0, targetX: 0, targetY: 0, tilt: 0 }
  const show = (row: HTMLElement, x: number, y: number) => {
    image.src = row.dataset.image!
    position.targetX = x
    position.targetY = y
    list.querySelectorAll('.index-row').forEach((other) => other.classList.toggle('active', other === row))
    list.classList.add('hovering')
    preview.classList.add('visible')
  }
  list.querySelectorAll<HTMLElement>('.index-row').forEach((row) => {
    row.addEventListener('pointerenter', (event) => show(row, event.clientX, event.clientY))
  })
  list.addEventListener('pointermove', (event) => {
    position.targetX = event.clientX
    position.targetY = event.clientY
  })
  list.addEventListener('pointerleave', () => {
    list.classList.remove('hovering')
    preview.classList.remove('visible')
    list.querySelectorAll('.index-row').forEach((other) => other.classList.remove('active'))
  })
  gsap.ticker.add(() => {
    const deltaX = position.targetX - position.x
    position.x += deltaX * 0.14
    position.y += (position.targetY - position.y) * 0.14
    position.tilt += (gsap.utils.clamp(-8, 8, deltaX * 0.06) - position.tilt) * 0.12
    preview.style.transform = `translate(${position.x}px, ${position.y}px) translate(-50%, -50%) rotate(${position.tilt}deg)`
  })
  ;(window as unknown as { previewRow: (index: number) => void }).previewRow = (index: number) => {
    const row = list.querySelectorAll<HTMLElement>('.index-row')[index]
    const rect = row.getBoundingClientRect()
    show(row, rect.left + rect.width * 0.62, rect.top + rect.height / 2)
    position.x = position.targetX
    position.y = position.targetY
  }
}

function zoomThrough() {
  const words = gsap.utils.toArray<HTMLElement>('.zoom-word')
  if (!words.length) return
  const timeline = gsap.timeline({ scrollTrigger: { trigger: '.block.zoom', start: 'top top', end: 'bottom bottom', scrub: 1 } })
  words.forEach((word, index) => {
    const at = index * 1.6
    timeline.fromTo(word, { scale: 0.86, opacity: 0, filter: 'blur(4px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.8, ease: 'power2.out' }, at)
    if (index < words.length - 1) timeline.to(word, { scale: 7, opacity: 0, duration: 1, ease: 'power2.in' }, at + 1)
  })
  timeline.to({}, { duration: 0.6 })
}

function darkTop() {
  const triggers = gsap.utils.toArray<HTMLElement>('.block.rail, .block.contact').map((block) =>
    ScrollTrigger.create({ trigger: block, start: 'top 48px', end: 'bottom 48px', onToggle: () => document.documentElement.classList.toggle('top-dark', triggers.some((trigger) => trigger.isActive)) }),
  )
}

function interactions() {
  gsap.utils.toArray<HTMLElement>('.section-head .line > span, .transform-copy .line > span, .day-copy .line > span, .screen-copy .line > span, .rail-head .line > span').forEach((line) => gsap.from(line, { yPercent: 100, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: line, start: 'top 88%' } }))
  if (document.querySelector('.statement')) gsap.fromTo('.statement .word', { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top 78%', end: 'bottom 50%', scrub: true } })
  if (document.querySelector('.story-text')) gsap.from('.story-text', { opacity: 0, y: 40, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.story-text', start: 'top 85%' } })
  gsap.utils.toArray<HTMLElement>('.index-row, .move').forEach((row) => gsap.from(row, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', clearProps: 'opacity,transform', scrollTrigger: { trigger: row, start: 'top 92%' } }))
  const transform = document.querySelector('.transform-pin')
  if (transform) {
    gsap.timeline({ scrollTrigger: { trigger: transform, start: 'top top', end: mobile ? '+=100%' : '+=140%', scrub: true, pin: true } })
      .fromTo('.transform-stage .code', { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', ease: 'none' }, 0)
      .fromTo('.transform-stage .divider', { left: '100%' }, { left: '0%', ease: 'none' }, 0)
  }
  gsap.utils.toArray<HTMLElement>('.stack-panel').forEach((panel) => {
    const frame = panel.querySelector('.stack-frame')!
    gsap.from(frame, { y: 120, opacity: 0.4, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'top 20%', scrub: true } })
    gsap.fromTo(panel.querySelector('img'), { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true } })
  })
  const log = document.querySelector('.day-pin')
  if (log && mobile) {
    gsap.utils.toArray<HTMLElement>('.log-line').forEach((line) => ScrollTrigger.create({ trigger: line, start: 'top 88%', onEnter: () => line.classList.add('on') }))
    gsap.utils.toArray<HTMLElement>('.day-move').forEach((move) => move.classList.add('on'))
  }
  if (log && !mobile) {
    const lines = gsap.utils.toArray<HTMLElement>('.log-line')
    const movesList = gsap.utils.toArray<HTMLElement>('.day-move')
    ScrollTrigger.create({
      trigger: log,
      start: 'top top',
      end: '+=180%',
      pin: true,
      scrub: true,
      onUpdate: (self) => {
        const shown = Math.round(self.progress * lines.length)
        lines.forEach((line, index) => line.classList.toggle('on', index < Math.max(1, shown)))
        const current = lines[Math.max(0, shown - 1)]
        const stage = current.classList.contains('live') ? 3 : current.classList.contains('critic') ? 2 : shown > 1 ? 1 : 0
        movesList.forEach((move, index) => move.classList.toggle('on', index === stage))
      },
    })
  }
  const screen = document.querySelector('.screen-pin')
  if (screen) {
    const layers = gsap.utils.toArray<HTMLElement>('.screen-stage .layer')
    const steps = gsap.utils.toArray<HTMLElement>('.screen-step')
    const setStep = (current: number) => {
      layers.forEach((layer, index) => layer.classList.toggle('on', index === current))
      steps.forEach((step, index) => step.classList.toggle('on', index === current))
    }
    setStep(0)
    const progress = (value: number) => setStep(Math.min(layers.length - 1, Math.floor(value * layers.length)))
    if (mobile) ScrollTrigger.create({ trigger: screen.parentElement, start: 'top top', end: 'bottom bottom', onUpdate: (self) => progress(self.progress) })
    else ScrollTrigger.create({ trigger: screen, start: 'top top', end: `+=${layers.length * 75}%`, pin: true, onUpdate: (self) => progress(self.progress) })
  }
  zoomThrough()
  gsap.utils.toArray<HTMLElement>('.contact .line > span').forEach((line) => gsap.from(line, { yPercent: 100, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: line, start: 'top 88%' } }))
  const track = document.querySelector<HTMLElement>('.rail-track')
  const railHead = document.querySelector<HTMLElement>('.rail-head')
  if (track && railHead && mobile) track.before(railHead)
  if (track && !mobile) {
    gsap.to(track, { x: () => -(track.scrollWidth - window.innerWidth * 0.95), ease: 'none', scrollTrigger: { trigger: '.rail-pin', start: 'top top', end: () => `+=${track.scrollWidth - window.innerWidth * 0.95}`, scrub: true, pin: true, invalidateOnRefresh: true } })
  }
}

const anchorsBySection: Partial<Record<Section, string>> = { statement: 'process', index: 'work', stack: 'work', rail: 'work', day: 'process', screen: 'process', moves: 'process', contact: 'contact' }

function mobileChrome() {
  const tabs = [
    ['process', 'How I work'],
    ['work', 'Work'],
    ['contact', 'Contact'],
  ]
  const bar = document.createElement('nav')
  bar.className = 'tabbar'
  bar.setAttribute('aria-label', 'Sections')
  bar.innerHTML = `${tabs.map(([id, label]) => `<a href="#${id}" data-tab="${id}">${label}</a>`).join('')}`
  document.body.append(bar)
  bar.querySelectorAll<HTMLAnchorElement>('a').forEach((link) =>
    link.addEventListener('click', (event) => {
      event.preventDefault()
      const target = document.getElementById(link.dataset.tab!)
      target?.scrollIntoView({ behavior: 'smooth' })
    }),
  )
}

function trackTabs() {
  const bar = document.querySelector('.tabbar')
  if (!bar) return
  ;['work', 'process', 'contact'].forEach((id) => {
    const target = document.getElementById(id)
    if (!target) return
    ScrollTrigger.create({ trigger: target, start: 'top 60%', end: 'bottom 60%', onToggle: (self) => bar.querySelector(`[data-tab="${id}"]`)!.classList.toggle('active', self.isActive) })
  })
  ScrollTrigger.refresh()
}

function reloadOnStaleChunks() {
  window.addEventListener('vite:preloadError', (event) => {
    if (sessionStorage.getItem('reloaded-for-chunks')) return
    sessionStorage.setItem('reloaded-for-chunks', '1')
    event.preventDefault()
    window.location.reload()
  })
  window.setTimeout(() => sessionStorage.removeItem('reloaded-for-chunks'), 10000)
}

export async function page(heroCopy: Hero, order: Section[], statement = '') {
  reloadOnStaleChunks()
  if (!mobile) smoothScroll()
  ScrollTrigger.config({ ignoreMobileResize: true })
  const main = document.querySelector('main')!
  const builders: Record<Section, () => string> = {
    statement: () => statementSection(statement),
    zoom: zoomSection,
    system: systemSection,
    story: storySection,
    transform: transformSection,
    index: indexSection,
    stack: stackSection,
    rail: railSection,
    day: daySection,
    screen: screenSection,
    moves: movesSection,
    contact: contactSection,
  }
  const heroSection = document.createElement('section')
  heroSection.className = 'hero'
  main.append(heroSection)
  order.forEach((name) => {
    const section = document.createElement('section')
    section.className = `block ${name}`
    const anchor = anchorsBySection[name]
    if (anchor && !document.getElementById(anchor)) section.id = anchor
    section.innerHTML = builders[name]()
    main.append(section)
  })
  indexPreview()
  if (mobile) mobileChrome()
  void hero(heroSection, heroCopy)
  interactions()
  const eager = [...document.images].filter((image) => image.loading !== 'lazy' && !image.complete)
  await Promise.race([Promise.all(eager.map((image) => new Promise((resolve) => (image.onload = image.onerror = resolve)))), new Promise((resolve) => window.setTimeout(resolve, 2500))])
  document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((image) => image.addEventListener('load', () => ScrollTrigger.refresh(), { once: true }))
  ScrollTrigger.refresh()
  darkTop()
  if (mobile) trackTabs()
}
