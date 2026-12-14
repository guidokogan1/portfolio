import '@fontsource-variable/inter-tight'
import './play.css'
import gsap from 'gsap'
import { createStage } from './stage'
import { connectors } from './shapes'
import { thread } from './thread'
import { paintWork, riseLines, runWhileVisible, smoothScroll, works } from './common'

smoothScroll()

function workRows() {
  const list = document.querySelector('.work-list')!
  works.forEach((work, index) => {
    const row = document.createElement('article')
    row.className = `work ${index % 2 ? 'right' : 'left'}`
    row.innerHTML = `<canvas data-thread-x="${index % 2 ? 0.15 : 0.85}" data-thread-y="0.5"></canvas><div class="work-text"><h3>${work.title}</h3><p>${work.tag}</p></div>`
    list.append(row)
    paintWork(row.querySelector('canvas')!, work, index)
  })
}

async function start() {
  workRows()
  const canvas = document.querySelector<HTMLCanvasElement>('.scene')!
  const stage = await createStage({
    canvas,
    background: '#0d0e12',
    shapes: connectors(['#e9eaee', '#09090b', '#3d7fe0']),
    count: 48,
    scale: [1.1, 1.6],
    mode: 'cluster',
    cameraZ: 13,
  })
  runWhileVisible(canvas, stage.step)
  await document.fonts.ready
  gsap.from('.frame', { clipPath: 'inset(50% 50% 50% 50% round 16px)', duration: 1.6, ease: 'expo.inOut' })
  gsap.from('.logo, .actions > *, .legend > *', { opacity: 0, y: 10, duration: 0.9, ease: 'power3.out', stagger: 0.05, delay: 0.6 })
  gsap.to('.frame', { scale: 0.94, borderRadius: 28, ease: 'none', scrollTrigger: { trigger: '.stage', start: 'top top', end: 'bottom top', scrub: true } })
  riseLines('.statement .line > span', '.statement')
  gsap.utils.toArray<HTMLElement>('.work').forEach((row) => gsap.from(row, { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 85%' } }))
  const anchors = gsap.utils.toArray<HTMLElement>('[data-thread-x]')
  thread(anchors, { color: '#3d7fe0', width: 24 })
}

start()
