import '@fontsource-variable/inter-tight'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import '../play/play.css'
import '../play/r7.css'
import '../play/r8.css'
import './case.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { projects } from '../play/content8'
import { email } from '../cv/resume'
import { benefitFlowStory, bindBenefitFlow } from './benefitflow'
import { bindSofiStory, sofiStory } from './sofi'
import { cases, type Shot } from './cases'

gsap.registerPlugin(ScrollTrigger)

const mobile = window.matchMedia('(max-width: 760px)').matches
const slug = new URLSearchParams(location.search).get('p') ?? projects[0].slug
const index = Math.max(0, projects.findIndex((project) => project.slug === slug))
const project = projects[index]
const story = cases[project.slug]
const isBenefitFlow = project.slug === 'benefitflow'
const isSofi = project.slug === 'sofi'
const next = projects[(index + 1) % projects.length]
const pad = (value: number) => String(value).padStart(2, '0')

document.title = `${project.title} — Guido Kogan`

function frame(shot: Shot) {
  const image = `<img src="${shot.src}" alt="${shot.caption}" loading="lazy" />`
  if (shot.kind === 'screen') return `<div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>${project.url ?? project.title.toLowerCase().replace(/\s/g, '') + '.com'}</span></div>${image}</div>`
  if (shot.kind === 'phone') return `<div class="handset">${image}</div>`
  return `<div class="art">${image}</div>`
}

function figure(shot: Shot) {
  return `<figure class="cs-shot is-${shot.kind ?? 'art'}">${frame(shot)}<figcaption>${shot.caption}</figcaption></figure>`
}

function gallery(shots: Shot[]) {
  const rows: string[] = []
  let wide = true
  for (let position = 0; position < shots.length; position++) {
    const shot = shots[position]
    if (shot.kind === 'phone') {
      const phones = [shot]
      while (shots[position + 1]?.kind === 'phone') phones.push(shots[++position])
      rows.push(`<div class="row phones">${phones.map(figure).join('')}</div>`)
      continue
    }
    const partner = shots[position + 1]
    if (!wide && shot.kind === 'art' && partner?.kind === 'art') {
      rows.push(`<div class="row pair">${figure(shot)}${figure(partner)}</div>`)
      position++
    } else rows.push(`<div class="row single">${figure(shot)}</div>`)
    wide = !wide
  }
  return rows.join('')
}

const tag = project.built ? '<i class="tag built">Designed and built</i>' : '<i class="tag">Designed</i>'
const visit = project.url ? `<a class="pill light" href="https://${project.url}" target="_blank" rel="noopener">Visit ${project.url}<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 13 13 3M3 3h10v10"/></svg></a>` : ''
const [cover, ...rest] = story.shots

const stats = () => (story.stats ? `<section class="case-stats">${story.stats.map((stat) => `<div class="reveal"><b>${stat.value}</b><span>${stat.label}</span></div>`).join('')}</section>` : '')

const standardCase = () => `
  <section class="case-head">
    <p class="case-meta reveal"><span>${pad(index + 1)} / ${pad(projects.length)}</span><span>${project.year}</span>${story.via ? `<span>${story.via}</span>` : ''}<span>${project.role}</span>${tag}</p>
    <h1><span class="line"><span>${project.title}</span></span></h1>
    <p class="case-intro reveal">${story.intro}</p>
    ${visit ? `<div class="case-links reveal">${visit}${isSofi ? '<a href="#team">Meet the team ↓</a><a href="#analytics">See the numbers ↓</a>' : ''}</div>` : ''}
  </section>
  ${isSofi ? stats() : ''}
  <section class="case-cover${isSofi ? ' sf-cover' : ''}">${figure(cover)}</section>
  ${isSofi ? '' : `<section class="case-brief">
    <div class="reveal"><h2>The problem</h2><p>${story.problem}</p></div>
    <div><h2 class="reveal">What I did</h2><ol>${story.did.map((item, position) => `<li class="reveal"><span>${pad(position + 1)}</span><p>${item}</p></li>`).join('')}</ol></div>
  </section>`}
  ${isSofi ? '' : stats()}
  ${isSofi ? sofiStory(figure) : ''}
  ${isSofi ? '' : `<section class="case-gallery">${gallery(rest)}${story.note ? `<p class="case-note">${story.note}</p>` : ''}</section>`}
`

document.querySelector('main')!.innerHTML = `
  ${isBenefitFlow ? benefitFlowStory(story) : standardCase()}
  <a class="case-next" href="case.html?p=${next.slug}">
    <span class="case-next-label">Next project</span>
    <span class="case-next-title"><span class="line"><span>${next.title}</span></span></span>
    <span class="case-next-meta">${next.role} · ${next.year}</span>
    <span class="case-next-shot"><img src="${next.image}" alt="" loading="lazy" /></span>
  </a>
  <footer class="case-foot">Guido Kogan · <a href="mailto:${email}">${email}</a> · <a href="cv.html">Résumé</a></footer>`

if (isSofi) bindSofiStory()
if (isBenefitFlow) bindBenefitFlow()
const interactive = isSofi || isBenefitFlow
if (interactive && location.hash) {
  document.fonts.ready.then(() => document.getElementById(location.hash.slice(1))?.scrollIntoView())
}

const aura = document.createElement('div')
aura.className = 'aura'
aura.setAttribute('aria-hidden', 'true')
aura.innerHTML = '<i></i><i></i><i></i>'
document.body.prepend(aura)

if (!mobile && !(interactive && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
  const lenis = new Lenis({ lerp: 0.09, anchors: interactive })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}

if (!isBenefitFlow) {
  gsap.from('.case-head .line > span', { yPercent: 100, duration: 1.7, ease: 'expo.out' })
  gsap.fromTo('.case-cover .cs-shot', { clipPath: 'inset(18% 10% 0% 10% round 28px)', y: 80 }, { clipPath: 'inset(0% 0% 0% 0% round 16px)', y: 0, duration: 2, delay: 0.25, ease: 'expo.out', clearProps: 'clipPath,transform' })
  gsap.utils.toArray<HTMLElement>('.case-gallery .cs-shot').forEach((shot) => gsap.from(shot, { y: 60, opacity: 0, duration: 1.4, ease: 'expo.out', clearProps: 'opacity,transform', scrollTrigger: { trigger: shot, start: 'top 90%' } }))
}
gsap.from('.case-next-title .line > span', { yPercent: 100, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.case-next', start: 'top 70%' } })

const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('in')
      observer.unobserve(entry.target)
    }),
  { rootMargin: '0px 0px -8% 0px' },
)
document.querySelectorAll('.reveal').forEach((element) => observer.observe(element))

document.querySelectorAll('.case-next, .sf-night, .bf-lab').forEach((trigger) => {
  ScrollTrigger.create({ trigger, start: 'top 48px', end: 'bottom 48px', onToggle: (self) => document.documentElement.classList.toggle('top-dark', self.isActive) })
})
if (interactive) {
  const resize = new ResizeObserver(() => ScrollTrigger.refresh())
  resize.observe(document.querySelector('main')!)
}
document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((image) => image.addEventListener('load', () => ScrollTrigger.refresh(), { once: true }))
