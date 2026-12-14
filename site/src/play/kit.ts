import '@fontsource-variable/inter-tight'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import './play.css'
import gsap from 'gsap'
import { createStage } from './stage'
import { glyphs } from './shapes'
import { thread } from './thread'
import { paintWork, riseLines, runWhileVisible, smoothScroll, works } from './common'

smoothScroll()

function workRows() {
  const list = document.querySelector('.work-list')!
  works.forEach((work, index) => {
    const row = document.createElement('article')
    row.className = 'work'
    row.innerHTML = `<span class="index">0${index + 1}</span><h3>${work.title}</h3><p>${work.tag}</p><canvas data-thread-x="0.5" data-thread-y="0.5"></canvas>`
    list.append(row)
    paintWork(row.querySelector('canvas')!, work, index)
  })
}

async function start() {
  workRows()
  const canvas = document.querySelector<HTMLCanvasElement>('.scene')!
  const shapes = await glyphs(['G', 'K', 'cursor', '⌘', '✓', '+'], ['#f2f2f4', '#3d7fe0', '#1b1c21'])
  const stage = await createStage({
    canvas,
    background: '#111216',
    shapes,
    count: 30,
    scale: [0.95, 1.55],
    mode: 'fall',
    cameraZ: 16,
  })
  runWhileVisible(canvas, stage.step)
  await document.fonts.ready
  riseLines('.giant .line > span', '.hero')
  gsap.from('.top > *, .hint', { opacity: 0, y: 10, duration: 1, ease: 'power3.out', stagger: 0.06, delay: 0.5 })
  gsap.to('.giant', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
  gsap.from('.pieces li', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '.pieces', start: 'top 80%' } })
  riseLines('.posts .line > span', '.posts')
  gsap.from('.post', { y: 120, rotate: (index) => [-6, 0, 6][index], opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.post-row', start: 'top 85%' } })
  thread(gsap.utils.toArray<HTMLElement>('[data-thread-x]'), { color: '#f2f2f4', width: 2, nodes: true })
}

start()
