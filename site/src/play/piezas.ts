import '@fontsource-variable/inter-tight'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import './play.css'
import * as THREE from 'three'
import gsap from 'gsap'
import { createStage } from './stage'
import { meanings, symbols, type SymbolKey } from './symbols'
import { thread } from './thread'
import { riseLines, runWhileVisible, smoothScroll } from './common'
import { fillPage, revealPage } from './page'

smoothScroll()

async function start() {
  fillPage('alternate')
  const canvas = document.querySelector<HTMLCanvasElement>('.scene')!
  const shapes = await symbols({ claude: '#3d7fe0', cursor: '#e9eaee', g: '#e9eaee', k: '#3d7fe0' }, ['#e9eaee', '#3d7fe0', '#09090b'])
  const stage = await createStage({ canvas, background: '#0d0e12', shapes, count: 40, scale: [1.0, 1.45], mode: 'cluster', cameraZ: 13 })
  runWhileVisible(canvas, stage.step)

  const caption = document.querySelector<HTMLElement>('.caption')!
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const objects = stage.bodies.map(({ object }) => object)
  const pick = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
    raycaster.setFromCamera(pointer, stage.camera)
    return raycaster.intersectObjects(objects, true)[0]
  }
  canvas.addEventListener('pointermove', (event) => (canvas.style.cursor = pick(event) ? 'pointer' : 'default'))
  canvas.addEventListener('click', (event) => {
    const hit = pick(event as PointerEvent)
    if (!hit) return
    const key = hit.object.userData.symbol as SymbolKey
    const owner = stage.bodies.find(({ object }) => object === hit.object || object.children.includes(hit.object))
    owner?.body.applyImpulse({ x: 0, y: 0, z: 6 * owner.body.mass() }, true)
    owner?.body.applyTorqueImpulse({ x: 0, y: 2 * owner.body.mass(), z: 0 }, true)
    caption.innerHTML = `<h3>${meanings[key].title}</h3><p>${meanings[key].text}</p>`
    gsap.fromTo(caption.children, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out', stagger: 0.05 })
  })

  await document.fonts.ready
  gsap.from('.frame', { clipPath: 'inset(50% 50% 50% 50% round 16px)', duration: 1.6, ease: 'expo.inOut' })
  gsap.from('.logo, .actions > *, .caption > *', { opacity: 0, y: 10, duration: 0.9, ease: 'power3.out', stagger: 0.05, delay: 0.6 })
  gsap.to('.frame', { scale: 0.94, borderRadius: 28, ease: 'none', scrollTrigger: { trigger: '.stage', start: 'top top', end: 'bottom top', scrub: true } })
  riseLines('.statement .line > span', '.statement')
  revealPage()
  thread(gsap.utils.toArray<HTMLElement>('[data-thread-x]'), { color: '#3d7fe0', width: 24 })
}

start()
