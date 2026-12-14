import '@fontsource-variable/inter-tight'
import '@fontsource/jetbrains-mono/500.css'
import './unseen.css'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import gsap from 'gsap'
import Lenis from 'lenis'
import { darkTone, drawScreen, lightTone, type ScreenKind } from '../foco/screens'

const projects: { title: string; tag: string; kind: ScreenKind; color: string; dark: boolean }[] = [
  { title: 'Agent console', tag: 'Product Design, Agents', kind: 'agents', color: '#14306a', dark: true },
  { title: 'Account search', tag: 'Search, Data', kind: 'accounts', color: '#d9c6a8', dark: false },
  { title: 'Release flow', tag: 'Design to Production', kind: 'release', color: '#0e4a57', dark: true },
  { title: 'Lab system', tag: 'Prototyping, Review', kind: 'agents', color: '#b8b1ef', dark: false },
  { title: 'Signals', tag: 'Data Product', kind: 'accounts', color: '#0c1117', dark: true },
  { title: 'Design system', tag: 'Tokens, Components', kind: 'release', color: '#5b9ee0', dark: false },
  { title: 'Quick search', tag: 'Navigation', kind: 'accounts', color: '#cfe3d6', dark: false },
  { title: 'Auto sync', tag: 'Integrations', kind: 'agents', color: '#2a2440', dark: true },
]

const lenis = new Lenis({ lerp: 0.08 })
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)

const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector<HTMLCanvasElement>('.room')!, antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.05
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

const scene = new THREE.Scene()
const background = new THREE.Color('#d7d7d5')
scene.background = background
scene.fog = new THREE.Fog(background, 6, 22)
const environment = new THREE.PMREMGenerator(renderer)
scene.environment = environment.fromScene(new RoomEnvironment(), 0.04).texture
scene.environmentIntensity = 0.55

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60)
const sun = new THREE.DirectionalLight('#ffffff', 2.2)
sun.position.set(3, 8, 4)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.camera.left = -12
sun.shadow.camera.right = 12
sun.shadow.camera.top = 12
sun.shadow.camera.bottom = -12
sun.shadow.radius = 6
scene.add(sun, new THREE.HemisphereLight('#ffffff', '#cfcfcc', 0.9))

function archShape() {
  const shape = new THREE.Shape()
  shape.moveTo(-1, 0)
  shape.lineTo(-1, 3.6)
  shape.lineTo(1, 3.6)
  shape.lineTo(1, 0)
  shape.lineTo(0.68, 0)
  shape.lineTo(0.68, 2.25)
  shape.absarc(0, 2.25, 0.68, 0, Math.PI, false)
  shape.lineTo(-0.68, 0)
  shape.closePath()
  return shape
}

const archGeometry = new THREE.ExtrudeGeometry(archShape(), { depth: 0.55, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 4, curveSegments: 48 })
const plaster = new THREE.MeshStandardMaterial({ color: '#f1f0ec', roughness: 0.92, metalness: 0 })
const arches = new THREE.Group()
const spacing = 2.2
const count = 12
for (let index = 0; index < count; index++) {
  for (const side of [-1, 1]) {
    const arch = new THREE.Mesh(archGeometry, plaster)
    arch.castShadow = true
    arch.receiveShadow = true
    arch.rotation.y = side * Math.PI * 0.5
    arch.position.set(side * 3.1, 0, -index * spacing)
    arches.add(arch)
  }
}
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 80), new THREE.MeshStandardMaterial({ color: '#e4e3df', roughness: 1 }))
floor.rotation.x = -Math.PI / 2
floor.position.z = -20
floor.receiveShadow = true
scene.add(arches, floor)

const pointer = { x: 0, y: 0 }
window.addEventListener('pointermove', (event) => {
  pointer.x = event.clientX / window.innerWidth - 0.5
  pointer.y = event.clientY / window.innerHeight - 0.5
})

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight, false)
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
}
resize()
window.addEventListener('resize', resize)

const view = { x: 0, y: 0 }
gsap.ticker.add(() => {
  const travel = (lenis.scroll * 0.0035) % spacing
  view.x += (pointer.x * 0.5 - view.x) * 0.04
  view.y += (pointer.y * 0.25 - view.y) * 0.04
  camera.position.set(view.x, 1.75 - view.y, 4.2 - travel)
  camera.lookAt(view.x * 0.4, 1.7, -8 - travel)
  renderer.render(scene, camera)
})

const grid = document.querySelector<HTMLElement>('.grid')!
const scale = Math.min(window.devicePixelRatio, 2)
const cards = projects.map((project, index) => {
  const card = document.createElement('article')
  card.className = 'card'
  card.innerHTML = `<canvas></canvas><div class="card-meta"><div><strong>${project.title}</strong><span>${project.tag}</span></div><span>↘</span></div>`
  grid.append(card)
  const canvas = card.querySelector('canvas')!
  return { card, canvas, context: canvas.getContext('2d')!, project, visible: false, index }
})

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const item = cards.find((candidate) => candidate.card === entry.target)
    if (item) item.visible = entry.isIntersecting
  })
})
cards.forEach((item) => observer.observe(item.card))

function paintCard(item: (typeof cards)[number], time: number) {
  const width = item.canvas.clientWidth
  const height = item.canvas.clientHeight
  if (item.canvas.width !== Math.round(width * scale)) {
    item.canvas.width = Math.round(width * scale)
    item.canvas.height = Math.round(height * scale)
  }
  const context = item.context
  context.setTransform(scale, 0, 0, scale, 0, 0)
  context.fillStyle = item.project.color
  context.fillRect(0, 0, width, height)
  context.save()
  context.translate(width * 0.52, height * 0.56)
  context.rotate(item.index % 2 ? -0.05 : 0.04)
  const screenWidth = width * 0.78
  const screenHeight = screenWidth * 0.62
  context.fillStyle = 'rgba(0,0,0,0.22)'
  context.filter = 'blur(14px)'
  context.fillRect(-screenWidth / 2 + 10, -screenHeight / 2 + 24, screenWidth, screenHeight)
  context.filter = 'none'
  drawScreen(context, { x: -screenWidth / 2, y: -screenHeight / 2, width: screenWidth, height: screenHeight }, time + item.index, true, item.project.kind, item.project.dark ? darkTone : lightTone)
  context.restore()
}

let bend = 0
gsap.ticker.add((time) => {
  bend += (THREE.MathUtils.clamp(lenis.velocity * 0.35, -14, 14) - bend) * 0.12
  cards.forEach((item) => {
    if (!item.visible) return
    const top = item.card.getBoundingClientRect().top
    const curl = THREE.MathUtils.clamp((230 - top) / 260, 0, 1)
    item.card.style.transformOrigin = '50% 100%'
    item.card.style.opacity = (1 - curl * 0.95).toFixed(3)
    item.card.style.transform = `rotateX(${(curl * 48 - bend).toFixed(2)}deg) scaleY(${(1 - Math.abs(bend) * 0.004).toFixed(4)})`
    paintCard(item, time)
  })
})

document.fonts.ready.then(() => {
  gsap.from('h1, .filters li', { opacity: 0, y: 16, duration: 1, ease: 'power3.out', stagger: 0.05, delay: 0.2 })
  gsap.from('.card', { opacity: 0, y: 80, duration: 1.4, ease: 'expo.out', stagger: 0.1, delay: 0.35 })
})
