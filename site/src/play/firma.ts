import '@fontsource-variable/inter-tight'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import './play.css'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createStage } from './stage'
import { symbols } from './symbols'
import { thread } from './thread'
import { riseLines, runWhileVisible, smoothScroll } from './common'
import { fillPage, revealPage } from './page'

smoothScroll()

function signature(viewWidth: number, viewHeight: number) {
  const sample = document.createElement('canvas')
  sample.width = 420
  sample.height = 220
  const context = sample.getContext('2d')!
  context.fillStyle = '#000'
  context.font = '600 210px "Inter Tight Variable", sans-serif'
  context.textBaseline = 'middle'
  context.textAlign = 'center'
  context.fillText('GK', 210, 116)
  const pixels = context.getImageData(0, 0, 420, 220).data
  const step = 21
  const homes: THREE.Vector3[] = []
  const width = viewWidth * 0.6
  const height = width * (220 / 420)
  for (let y = step / 2; y < 220; y += step) {
    for (let x = step / 2; x < 420; x += step) {
      if (pixels[(Math.floor(y) * 420 + Math.floor(x)) * 4 + 3] > 128) {
        homes.push(new THREE.Vector3(viewWidth * 0.16 + (x / 420 - 0.5) * width, (0.5 - y / 220) * height + viewHeight * 0.06, 0))
      }
    }
  }
  return homes
}

async function start() {
  fillPage('grid')
  await document.fonts.ready
  const canvas = document.querySelector<HTMLCanvasElement>('.scene')!
  const shapes = await symbols({ claude: '#3d7fe0', cursor: '#0b0c10', g: '#0b0c10', k: '#3d7fe0' }, ['#0b0c10', '#3d7fe0', '#f6f7f9'])
  const cameraZ = 15
  const viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(16)) * cameraZ
  const viewWidth = viewHeight * (canvas.clientWidth / canvas.clientHeight)
  const homes = signature(viewWidth, viewHeight).sort(() => Math.random() - 0.5)
  const stage = await createStage({ canvas, background: '#e9ebf0', shapes, count: homes.length, scale: [0.34, 0.38], mode: 'swarm', cameraZ, homes })
  const control = { held: false, scrolled: 0 }
  const hero = document.querySelector<HTMLElement>('.hero')!
  hero.addEventListener('pointerdown', () => (control.held = true))
  window.addEventListener('pointerup', () => (control.held = false))
  ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', onUpdate: (self) => (control.scrolled = Math.min(1, self.progress * 2.4)) })
  runWhileVisible(canvas, (time) => {
    const target = Math.max(control.held ? 1 : 0, control.scrolled)
    stage.state.order += (target - stage.state.order) * 0.05
    hero.classList.toggle('ordered', stage.state.order > 0.6)
    stage.step(time)
  })
  riseLines('.hero .line > span', '.hero')
  gsap.from('.top > *, .hold', { opacity: 0, y: 10, duration: 1, ease: 'power3.out', stagger: 0.06, delay: 0.5 })
  revealPage()
  thread(gsap.utils.toArray<HTMLElement>('[data-thread-x]'), { color: '#3d7fe0', width: 3, nodes: true })
}

start()
