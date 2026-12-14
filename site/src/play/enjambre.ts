import '@fontsource-variable/inter-tight'
import './play.css'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createStage } from './stage'
import { agents } from './shapes'
import { thread } from './thread'
import { paintWork, riseLines, runWhileVisible, smoothScroll, works } from './common'

smoothScroll()

function workRows() {
  const list = document.querySelector('.work-list')!
  works.forEach((work, index) => {
    const row = document.createElement('figure')
    row.innerHTML = `<canvas data-thread-x="0.5" data-thread-y="0.5"></canvas><figcaption>${work.title}<span>${work.tag}</span></figcaption>`
    list.append(row)
    paintWork(row.querySelector('canvas')!, work, index)
  })
}

function grid(columns: number, rows: number, gap: number, offsetX: number) {
  const homes: THREE.Vector3[] = []
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      homes.push(new THREE.Vector3(offsetX + (column - (columns - 1) / 2) * gap, ((rows - 1) / 2 - row) * gap, 0))
    }
  }
  return homes
}

async function start() {
  workRows()
  const canvas = document.querySelector<HTMLCanvasElement>('.scene')!
  const shapes = [agents(['#0b0c10'])[0], agents(['#f6f7f9'])[1], agents(['#3d7fe0'])[2]]
  const homes = grid(8, 3, 1.35, 2.2)
  const stage = await createStage({
    canvas,
    background: '#e9ebf0',
    shapes,
    count: 24,
    scale: [0.95, 1.15],
    mode: 'swarm',
    cameraZ: 15,
    homes: homes.sort(() => Math.random() - 0.5),
  })
  const control = { held: false, scrolled: 0 }
  const hero = document.querySelector<HTMLElement>('.hero')!
  hero.addEventListener('pointerdown', () => (control.held = true))
  window.addEventListener('pointerup', () => (control.held = false))
  ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', onUpdate: (self) => (control.scrolled = Math.min(1, self.progress * 2.2)) })
  runWhileVisible(canvas, (time) => {
    const target = Math.max(control.held ? 1 : 0, control.scrolled)
    stage.state.order += (target - stage.state.order) * 0.06
    hero.classList.toggle('ordered', stage.state.order > 0.6)
    stage.step(time)
  })
  await document.fonts.ready
  riseLines('.hero .line > span', '.hero')
  gsap.from('.top > *, .hold', { opacity: 0, y: 10, duration: 1, ease: 'power3.out', stagger: 0.06, delay: 0.5 })
  gsap.from('.role', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.roles', start: 'top 80%' } })
  riseLines('.process .line > span', '.process')
  gsap.from('.process li', { x: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.process ol', start: 'top 80%' } })
  thread(gsap.utils.toArray<HTMLElement>('[data-thread-x]'), { color: '#3d7fe0', width: 3, nodes: true })
}

start()
