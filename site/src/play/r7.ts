import '@fontsource-variable/inter-tight'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource/jetbrains-mono/500.css'
import './play.css'
import './r7.css'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createStage } from './stage'
import { symbols } from './symbols'
import { thread } from './thread'
import { paintWork, runWhileVisible, smoothScroll, works } from './common'
import { code, past, shipped, story, studio } from './content'

export type Section = 'story' | 'gallery' | 'transform' | 'studio' | 'shipped' | 'journey' | 'contact'

type Hero = { lines: [string, string]; sub: string }

function lettersHomes(viewWidth: number, viewHeight: number) {
  const width = 520
  const height = 260
  const sample = document.createElement('canvas')
  sample.width = width
  sample.height = height
  const context = sample.getContext('2d')!
  context.font = '700 250px "Inter Tight Variable", sans-serif'
  context.textBaseline = 'middle'
  const gWidth = context.measureText('G').width
  const gap = 14
  const total = gWidth + gap + context.measureText('K').width
  const start = (width - total) / 2
  context.fillText('G', start, height / 2 + 8)
  context.fillText('K', start + gWidth + gap, height / 2 + 8)
  const pixels = context.getImageData(0, 0, width, height).data
  const step = 15
  const worldWidth = viewWidth * 0.52
  const worldHeight = worldWidth * (height / width)
  const split = start + gWidth + gap / 2
  const left: THREE.Vector3[] = []
  const right: THREE.Vector3[] = []
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      if (pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] < 140) continue
      const point = new THREE.Vector3(viewWidth * 0.17 + (x / width - 0.5) * worldWidth, (0.5 - y / height) * worldHeight + viewHeight * 0.07, 0)
      ;(x < split ? left : right).push(point)
    }
  }
  return { left, right }
}

async function hero(section: HTMLElement, copy: Hero) {
  section.innerHTML = `<canvas class="scene"></canvas><div class="hero-copy"><h1><span class="line"><span>${copy.lines[0]}</span></span><span class="line"><span>${copy.lines[1]}</span></span></h1><p class="hold" data-thread-x="0.02" data-thread-y="0.5"><b></b>${copy.sub}</p></div>`
  await document.fonts.ready
  const canvas = section.querySelector<HTMLCanvasElement>('.scene')!
  const dark = await symbols({}, ['#0b0c10'])
  const blue = await symbols({}, ['#3d7fe0'])
  const cameraZ = 15
  const viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(16)) * cameraZ
  const viewWidth = viewHeight * (canvas.clientWidth / canvas.clientHeight)
  const { left, right } = lettersHomes(viewWidth, viewHeight)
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
  const stage = await createStage({ canvas, background: '#e9ebf0', shapes: [...dark, ...blue], count, scale: [0.27, 0.29], mode: 'swarm', cameraZ, homes })
  const control = { held: false, scrolled: 0 }
  section.addEventListener('pointerdown', () => (control.held = true))
  window.addEventListener('pointerup', () => (control.held = false))
  ScrollTrigger.create({ trigger: section, start: 'top top', end: 'bottom top', onUpdate: (self) => (control.scrolled = Math.min(1, self.progress * 2.4)) })
  runWhileVisible(canvas, (time) => {
    const target = Math.max(control.held ? 1 : 0, control.scrolled)
    stage.state.order += (target - stage.state.order) * 0.05
    section.classList.toggle('ordered', stage.state.order > 0.6)
    stage.step(time)
  })
  gsap.from(section.querySelectorAll('.line > span'), { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.1, delay: 0.2 })
  gsap.from(section.querySelector('.hold'), { opacity: 0, y: 10, duration: 1, delay: 0.8 })
}

function heading(title: string, kicker?: string) {
  return `<header class="section-head"><h2><span class="line"><span>${title}</span></span></h2>${kicker ? `<p>${kicker}</p>` : ''}</header>`
}

function storySection() {
  return `<p class="story-text" data-thread-x="0" data-thread-y="0.1">${story}</p>`
}

function gallerySection(title: string) {
  const rows = past
    .map(
      (project, index) => `<article class="past ${index % 2 ? 'flip' : ''}">
        <figure class="shot wide"${index === 0 ? ' data-thread-x="0.5" data-thread-y="0"' : ''}><img src="${project.images[0]}" alt="${project.title}" loading="lazy" /></figure>
        <figure class="shot"><img src="${project.images[1]}" alt="" loading="lazy" /></figure>
        <figcaption><h3>${project.title}</h3><p>${project.role}</p><span>${project.year}</span></figcaption>
      </article>`,
    )
    .join('')
  return `${heading(title, 'Products and design systems, 2023 and 2024.')}<div class="past-list">${rows}</div>`
}

function transformSection() {
  const lines = code.split('\n').map((line) => `<span>${line.replace(/</g, '&lt;').replace(/>/g, '&gt;') || '&nbsp;'}</span>`).join('')
  return `<div class="transform-pin">
    <div class="transform-copy"><h2><span class="line"><span>The same eye,</span></span><span class="line"><span>now in <em>code.</em></span></span></h2><p>I still design first. Then the studio turns it into the real thing, and I review it line by line.</p></div>
    <div class="transform-stage" data-thread-x="0.5" data-thread-y="0.5">
      <img src="work/sofi-1.jpg" alt="Explorando con Sofi" />
      <pre class="code"><code>${lines}</code></pre>
      <i class="divider"></i>
    </div>
  </div>`
}

function studioSection(title: string, kicker: string) {
  const groups = [...new Set(studio.map((member) => member.group))]
  const rows = groups
    .map(
      (group) => `<div class="group"><h4>${group}</h4>${studio
        .filter((member) => member.group === group)
        .map(
          (member) => `<div class="member"><b>${member.glyph.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</b><h3>${member.name}</h3><p>${member.text}</p><span class="state" data-states="${member.states.join('|')}">${member.states[0]}</span></div>`,
        )
        .join('')}</div>`,
    )
    .join('')
  return `${heading(title, kicker)}<div class="roster" data-thread-x="0.03" data-thread-y="0.02">${rows}</div>`
}

function shippedSection(title: string) {
  const rows = shipped
    .map(
      (project) => `<article class="ship">
        <div class="ship-media" data-thread-x="0.5" data-thread-y="0.5">${project.live ? '<canvas class="live"></canvas>' : `<img src="${project.image}" alt="${project.title}" loading="lazy" />`}${project.mobile ? `<img class="phone" src="${project.mobile}" alt="" loading="lazy" />` : ''}</div>
        <div class="ship-text"><h3>${project.title}</h3><span>${project.role}</span><p>${project.text}</p></div>
      </article>`,
    )
    .join('')
  return `${heading(title, 'Real products, in production today.')}<div class="ship-list">${rows}</div>`
}

function journeySection() {
  const steps = [
    { number: '01', title: 'The eye', text: 'Brand, type and photography first: Sofi in the parks, a warm pink and a calm layout for families planning a big trip.', image: 'work/sofi-1.jpg' },
    { number: '02', title: 'The studio builds', text: 'The offices write every page: one guide per park, itineraries, crowd calendars for 2026 and 2027, and the news.', image: 'work/sofi-s2.jpg' },
    { number: '03', title: 'The critics review', text: 'Copy, craft, patterns and user critics read every screen. I settle what they disagree on.', image: 'work/sofi-s3.jpg' },
    { number: '04', title: 'Shipped', text: 'Live at explorandoconsofi.com, on desktop and on the phone, where most families read it.', image: 'work/sofi-mobile.jpg' },
  ]
  const panels = steps
    .map((step) => `<article class="step"><figure class="${step.number === '04' ? 'tall' : ''}"><img src="${step.image}" alt="" loading="lazy" /></figure><div><span>${step.number}</span><h3>${step.title}</h3><p>${step.text}</p></div></article>`)
    .join('')
  return `<div class="journey-pin"><div class="journey-head" data-thread-x="0.02" data-thread-y="0.5"><h2><span class="line"><span>One project,</span></span><span class="line"><span>end to <em>end.</em></span></span></h2><p>Explorando con Sofi, from the first sketch to production.</p></div><div class="journey-track">${panels}</div></div>`
}

function contactSection() {
  return `<div class="contact" data-thread-x="0.5" data-thread-y="0.1"><h2>Let's make <em>something.</em></h2><a class="pill dark big" href="#">hello@guidokogan.com <i>•</i></a><p>Guido Kogan · Product designer and design engineer · Buenos Aires</p></div>`
}

function animateStates() {
  document.querySelectorAll<HTMLElement>('.state').forEach((element, index) => {
    const states = element.dataset.states!.split('|')
    let current = 0
    window.setInterval(() => {
      current = (current + 1) % states.length
      element.textContent = states[current]
      element.dataset.tone = /Pushing|Blocked|Asking|Waiting/.test(states[current]) ? 'warn' : /Approved|Shipped|Saved/.test(states[current]) ? 'done' : 'busy'
    }, 2600 + (index % 5) * 700)
  })
}

function interactions() {
  gsap.utils.toArray<HTMLElement>('.section-head .line > span, .transform-copy .line > span, .journey-head .line > span').forEach((line) => gsap.from(line, { yPercent: 110, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: line, start: 'top 90%' } }))
  gsap.from('.story-text', { opacity: 0, y: 40, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.story-text', start: 'top 85%' } })
  gsap.utils.toArray<HTMLElement>('.shot img').forEach((image) => gsap.fromTo(image, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: image.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }))
  gsap.utils.toArray<HTMLElement>('.past, .ship').forEach((block) => gsap.from(block.children, { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: block, start: 'top 85%' } }))
  gsap.utils.toArray<HTMLElement>('.shot').forEach((shot) => {
    shot.classList.add('blurred')
    ScrollTrigger.create({ trigger: shot, start: 'top 70%', onEnter: () => shot.classList.remove('blurred'), onLeaveBack: () => shot.classList.add('blurred') })
  })
  gsap.utils.toArray<HTMLElement>('.member').forEach((member) => gsap.from(member, { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: member, start: 'top 92%' } }))
  const transform = document.querySelector('.transform-pin')
  if (transform) {
    gsap.timeline({ scrollTrigger: { trigger: transform, start: 'top top', end: '+=140%', scrub: true, pin: true } })
      .fromTo('.transform-stage .code', { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', ease: 'none' }, 0)
      .fromTo('.transform-stage .divider', { left: '100%' }, { left: '0%', ease: 'none' }, 0)
  }
  const track = document.querySelector<HTMLElement>('.journey-track')
  if (track) {
    gsap.to(track, { x: () => -(track.scrollWidth - window.innerWidth), ease: 'none', scrollTrigger: { trigger: '.journey-pin', start: 'top top', end: () => `+=${track.scrollWidth}`, scrub: true, pin: true, invalidateOnRefresh: true } })
  }
  document.querySelectorAll<HTMLCanvasElement>('canvas.live').forEach((canvas) => paintWork(canvas, works[0], 0))
}

export async function page(heroCopy: Hero, order: Section[], titles: Partial<Record<Section, string>>) {
  smoothScroll()
  const main = document.querySelector('main')!
  const builders: Record<Section, () => string> = {
    story: storySection,
    gallery: () => gallerySection(titles.gallery ?? 'The eye'),
    transform: transformSection,
    studio: () => studioSection(titles.studio ?? 'The studio', 'Thirteen roles, one person deciding.'),
    shipped: () => shippedSection(titles.shipped ?? 'Shipped'),
    journey: journeySection,
    contact: contactSection,
  }
  const heroSection = document.createElement('section')
  heroSection.className = 'hero'
  main.append(heroSection)
  order.forEach((name) => {
    const section = document.createElement('section')
    section.className = `block ${name}`
    section.innerHTML = builders[name]()
    main.append(section)
  })
  animateStates()
  await hero(heroSection, heroCopy)
  interactions()
  await Promise.all([...document.images].map((image) => (image.complete ? null : new Promise((resolve) => (image.onload = image.onerror = resolve)))))
  ScrollTrigger.refresh()
  const handle = thread(gsap.utils.toArray<HTMLElement>('[data-thread-x]'), { color: '#3d7fe0', width: 3, nodes: true })
  ScrollTrigger.addEventListener('refresh', () => handle.rebuild())
}
