import '@fontsource-variable/inter-tight'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import './play.css'
import gsap from 'gsap'
import { createStage } from './stage'
import { symbols } from './symbols'
import { thread } from './thread'
import { riseLines, smoothScroll } from './common'
import { fillPage, revealPage } from './page'

const lenis = smoothScroll()

async function start() {
  fillPage('rows')
  const canvas = document.querySelector<HTMLCanvasElement>('.scene')!
  const shapes = await symbols({ claude: '#3d7fe0', cursor: '#f2f2f4', g: '#f2f2f4', k: '#3d7fe0' }, ['#f2f2f4', '#3d7fe0', '#1b1c21'])
  const stage = await createStage({ canvas, background: '#111216', shapes, count: 26, scale: [0.85, 1.3], mode: 'fall', cameraZ: 16 })
  let lastNudge = 0
  gsap.ticker.add((time) => {
    const speed = Math.abs(lenis.velocity)
    if (speed > 6 && time - lastNudge > 0.25) {
      stage.nudge(Math.min(speed * 0.035, 0.9))
      lastNudge = time
    }
    stage.step(time)
  })
  await document.fonts.ready
  riseLines('.giant .line > span', '.hero')
  gsap.from('.top > *, .hint', { opacity: 0, y: 10, duration: 1, ease: 'power3.out', stagger: 0.06, delay: 0.5 })
  gsap.to('.giant', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
  revealPage()
  thread(gsap.utils.toArray<HTMLElement>('[data-thread-x]'), { color: '#3d7fe0', width: 2, nodes: true })
}

start()
