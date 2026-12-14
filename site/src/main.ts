import './style.css'
import '@fontsource-variable/inter-tight'
import '@fontsource-variable/fraunces'
import '@fontsource/instrument-serif'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { EffectComposer, RenderPass, EffectPass, BloomEffect, NoiseEffect, VignetteEffect, BlendFunction } from 'postprocessing'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText)

type Identity = {
  bg: string
  ink: string
  accent: string
  muted: string
  display: string
  weight: string
  track: string
  grain: number
  glow: number
  threshold: number
}

const identities: Record<string, Identity> = {
  cobalt: { bg: '#ecebe7', ink: '#0d0d0f', accent: '#2b3bff', muted: '#84837f', display: '"Inter Tight Variable"', weight: '600', track: '-0.055em', grain: 0.22, glow: 1.0, threshold: 1.0 },
  tomato: { bg: '#ff4b2b', ink: '#140d0a', accent: '#fff3e6', muted: '#5a1d10', display: '"Fraunces Variable"', weight: '340', track: '-0.04em', grain: 0.26, glow: 1.0, threshold: 1.0 },
  night: { bg: '#0c0d0f', ink: '#f1eee8', accent: '#f4f1ea', muted: '#6f6d68', display: '"Instrument Serif"', weight: '400', track: '-0.02em', grain: 0.2, glow: 1.7, threshold: 1.0 },
}

const cases = [
  { title: 'Navigation and ⌘K', tag: 'Product' },
  { title: 'The usability release', tag: 'Product' },
  { title: 'Labs as living specs', tag: 'Process' },
  { title: 'A crew of design agents', tag: 'AI' },
  { title: 'The design system', tag: 'Systems' },
]

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const canvas = document.getElementById('gl') as HTMLCanvasElement
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false })
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
renderer.setSize(innerWidth, innerHeight)
renderer.toneMapping = THREE.NoToneMapping

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 200)
const pmrem = new THREE.PMREMGenerator(renderer)
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
scene.fog = new THREE.Fog(0xecebe7, 12, 44)

const keyLight = new THREE.DirectionalLight(0xffffff, 1.6)
keyLight.position.set(3, 5, 4)
scene.add(keyLight, new THREE.AmbientLight(0xffffff, 0.4))

const pathLength = 150
const pathPoints = Array.from({ length: 48 }, (_, index) => {
  const t = index / 47
  return new THREE.Vector3(Math.sin(t * Math.PI * 4.2) * 2.4, Math.cos(t * Math.PI * 3.1) * 1.3 - 0.3, -t * pathLength)
})
const path = new THREE.CatmullRomCurve3(pathPoints, false, 'catmullrom', 0.4)
const cameraPath = new THREE.CatmullRomCurve3(pathPoints.map((point) => point.clone().add(new THREE.Vector3(0, 1.15, 4.8))), false, 'catmullrom', 0.4)

const ribbonMaterial = new THREE.ShaderMaterial({
  uniforms: { uColor: { value: new THREE.Color() }, uDraw: { value: 0.05 }, uTime: { value: 0 }, uGlow: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform vec3 uColor; uniform float uDraw; uniform float uTime; uniform float uGlow; varying vec2 vUv;
    void main(){
      if (vUv.x > uDraw) discard;
      float head = smoothstep(uDraw - 0.015, uDraw, vUv.x);
      float pulse = 0.5 + 0.5 * sin(vUv.x * 900.0 - uTime * 6.0);
      vec3 color = uColor * (uGlow + head * uGlow * 2.5 + pulse * 0.15);
      gl_FragColor = vec4(color, 1.0);
      #include <colorspace_fragment>
    }`,
})
const ribbon = new THREE.Mesh(new THREE.TubeGeometry(path, 1400, 0.028, 10, false), ribbonMaterial)
scene.add(ribbon)


const scribbleCenter = new THREE.Vector3(2.4, 1.3, -1.5)
const scribbleRandom = (() => { let seed = 42; return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 } })()
const scribblePoints = Array.from({ length: 70 }, (_, index) => {
  const angle = index * 0.9 + scribbleRandom() * 1.4
  const radius = 0.6 + scribbleRandom() * 1.5
  return scribbleCenter.clone().add(new THREE.Vector3(Math.cos(angle) * radius * 1.4, Math.sin(angle * 1.3) * radius * 0.8, (scribbleRandom() - 0.5) * 1.6))
})
scribblePoints.push(path.getPointAt(0.004), path.getPointAt(0.01))
const scribbleMaterial = ribbonMaterial.clone()
scribbleMaterial.uniforms.uColor.value = new THREE.Color()
scribbleMaterial.uniforms.uDraw.value = 0
const scribble = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(scribblePoints, false, 'catmullrom', 0.5), 1600, 0.022, 8, false), scribbleMaterial)
scene.add(scribble)

const slab = new RoundedBoxGeometry(2.2, 1.4, 0.16, 6, 0.12)
const stationAt = (t: number, side: number) => path.getPointAt(t).add(new THREE.Vector3(side * 2.0, 1.0, 0))

const sketch = new THREE.LineSegments(new THREE.EdgesGeometry(slab, 1), new THREE.LineBasicMaterial({ color: 0x000000 }))
const sketchGrid = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.PlaneGeometry(2.0, 1.2, 8, 5)), new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25 }))
sketch.add(sketchGrid)
const clayMaterial = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 })
const lab = new THREE.Mesh(slab, clayMaterial)
const productMaterial = new THREE.MeshPhysicalMaterial({ roughness: 0.12, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 })
const product = new THREE.Mesh(slab, productMaterial)
const productScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.2), new THREE.MeshBasicMaterial({ toneMapped: false }))
productScreen.position.z = 0.081
product.add(productScreen)

const stations = [
  { object: sketch as THREE.Object3D, t: 0.17, side: -1 },
  { object: lab as THREE.Object3D, t: 0.33, side: 1 },
  { object: product as THREE.Object3D, t: 0.5, side: -1 },
]
stations.forEach(({ object, t, side }) => {
  object.position.copy(stationAt(t, side))
  object.rotation.y = side * -0.35
  object.scale.setScalar(1.35)
  scene.add(object)
})

const bendVertex = `
  uniform float uBend; varying vec2 vUv;
  void main(){
    vUv = uv;
    vec3 p = position;
    p.z -= sin(uv.x * 3.14159) * (0.35 + uBend);
    p.z -= sin(uv.y * 3.14159) * uBend * 0.4;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`
const bendFragment = `
  uniform sampler2D uMap; uniform float uReveal; uniform float uBend; varying vec2 vUv;
  void main(){
    float shift = uBend * 0.012;
    vec3 color = vec3(texture2D(uMap, vUv + vec2(shift, 0.0)).r, texture2D(uMap, vUv).g, texture2D(uMap, vUv - vec2(shift, 0.0)).b);
    gl_FragColor = vec4(color, uReveal);
    #include <colorspace_fragment>
  }`

const workStart = 0.6
const workEnd = 0.9
const panels = cases.map(() => {
  const material = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: null }, uReveal: { value: 0 }, uBend: { value: 0 } },
    vertexShader: bendVertex,
    fragmentShader: bendFragment,
    side: THREE.DoubleSide,
    transparent: true,
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.5, 48, 24), material)
  mesh.visible = false
  scene.add(mesh)
  return { mesh, material }
})
const panelOffset = new THREE.Vector3()

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

const drawScreen = (title: string, tag: string, identity: Identity, seed: number) => {
  const surface = document.createElement('canvas')
  surface.width = 1280
  surface.height = 800
  const pen = surface.getContext('2d') as CanvasRenderingContext2D
  const random = seeded(seed * 97 + 13)
  pen.fillStyle = identity.bg
  pen.fillRect(0, 0, 1280, 800)
  pen.fillStyle = identity.ink
  pen.fillRect(0, 0, 1280, 64)
  pen.fillStyle = identity.accent
  pen.fillRect(28, 20, 24, 24)
  pen.fillStyle = identity.bg
  pen.globalAlpha = 0.5
  for (let tab = 0; tab < 4; tab++) pen.fillRect(90 + tab * 110, 28, 70, 8)
  pen.globalAlpha = 1
  pen.fillStyle = identity.ink
  pen.font = `${identity.weight} 84px ${identity.display}, sans-serif`
  pen.fillText(title, 48, 190)
  pen.globalAlpha = 0.55
  pen.font = '500 26px "Inter Tight Variable", sans-serif'
  pen.fillText(tag, 50, 240)
  for (let row = 0; row < 6; row++) {
    const y = 300 + row * 72
    pen.globalAlpha = 0.14
    pen.fillRect(48, y, 700, 1)
    pen.globalAlpha = 0.5
    pen.fillRect(48, y + 28, 150 + random() * 120, 14)
    pen.globalAlpha = 0.3
    pen.fillRect(380, y + 28, 80 + random() * 90, 14)
    pen.fillRect(560, y + 28, 60 + random() * 120, 14)
  }
  pen.globalAlpha = 1
  const bars = 7
  for (let bar = 0; bar < bars; bar++) {
    const height = 90 + random() * 300
    pen.fillStyle = bar === bars - 2 ? identity.accent : identity.ink
    pen.globalAlpha = bar === bars - 2 ? 1 : 0.16
    pen.fillRect(820 + bar * 58, 720 - height, 40, height)
  }
  pen.globalAlpha = 1
  const texture = new THREE.CanvasTexture(surface)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType })
composer.addPass(new RenderPass(scene, camera))
const bloom = new BloomEffect({ intensity: 0.45, radius: 0.3, levels: 6, luminanceThreshold: 1.0, luminanceSmoothing: 0.05, mipmapBlur: true })
const noise = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY, premultiply: true })
composer.addPass(new EffectPass(camera, bloom, noise, new VignetteEffect({ darkness: 0.35, offset: 0.3 })))

const casesList = document.getElementById('cases') as HTMLOListElement
casesList.innerHTML = cases.map((entry, index) => `<li><small>${String(index + 1).padStart(2, '0')}</small>${entry.title}</li>`).join('')
const caseItems = [...casesList.querySelectorAll('li')]

const applyIdentity = async (key: string) => {
  const identity = identities[key]
  await document.fonts.load(`${identity.weight} 72px ${identity.display}`)
  const root = document.documentElement.style
  root.setProperty('--bg', identity.bg)
  root.setProperty('--ink', identity.ink)
  root.setProperty('--accent', identity.accent)
  root.setProperty('--muted', identity.muted)
  root.setProperty('--display', `${identity.display}, serif`)
  root.setProperty('--dweight', identity.weight)
  root.setProperty('--dtrack', identity.track)
  const background = new THREE.Color(identity.bg)
  scene.background = background
  ;(scene.fog as THREE.Fog).color.copy(background)
  ribbonMaterial.uniforms.uColor.value.set(identity.accent)
  ;(sketch.material as THREE.LineBasicMaterial).color.set(identity.ink)
  ;(sketchGrid.material as THREE.LineBasicMaterial).color.set(identity.ink)
  clayMaterial.color.set(identity.muted)
  productMaterial.color.set(identity.ink)
  const screen = productScreen.material as THREE.MeshBasicMaterial
  screen.map?.dispose()
  screen.map = drawScreen('Shipped', 'Production', identity, 7)
  screen.needsUpdate = true
  panels.forEach((panel, index) => {
    panel.material.uniforms.uMap.value?.dispose()
    panel.material.uniforms.uMap.value = drawScreen(cases[index].title, cases[index].tag, identity, index + 1)
  })
  noise.blendMode.opacity.value = identity.grain
  ribbonMaterial.uniforms.uGlow.value = identity.glow
  scribbleMaterial.uniforms.uGlow.value = identity.glow
  scribbleMaterial.uniforms.uColor.value.set(identity.accent)
  bloom.luminanceMaterial.threshold = identity.threshold
  document.querySelectorAll<HTMLButtonElement>('.ids button').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.id === key)))
}

document.querySelectorAll<HTMLButtonElement>('.ids button').forEach((button) => button.addEventListener('click', () => applyIdentity(button.dataset.id as string)))

const lenis = new Lenis({ lerp: reducedMotion ? 1 : 0.085, smoothWheel: !reducedMotion })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)

const journey = { progress: 0 }
ScrollTrigger.create({
  trigger: 'main',
  start: 'top top',
  end: 'bottom bottom',
  scrub: true,
  onUpdate: (self) => { journey.progress = self.progress },
})

const revealHeadings = () => {
  document.querySelectorAll<HTMLElement>('.split').forEach((heading, index) => {
    const split = SplitText.create(heading, { type: 'lines,words', linesClass: 'line', mask: 'lines' })
    if (index === 0) {
      gsap.from(split.words, { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.08, delay: 0.2 })
      return
    }
    gsap.from(split.words, {
      yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.04,
      scrollTrigger: { trigger: heading, start: 'top 82%' },
    })
  })
  gsap.from('.hero .lede, .hero .kick', { opacity: 0, y: 20, duration: 1.2, ease: 'expo.out', delay: 0.7, stagger: 0.1 })
}

const pointer = new THREE.Vector2()
const cursor = document.querySelector('.cursor') as HTMLDivElement
const cursorPosition = { x: innerWidth / 2, y: innerHeight / 2 }
addEventListener('pointermove', (event) => {
  pointer.set(event.clientX / innerWidth - 0.5, event.clientY / innerHeight - 0.5)
  cursorPosition.x = event.clientX
  cursorPosition.y = event.clientY
})
const cursorX = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' })
const cursorY = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' })
document.querySelectorAll('a, button').forEach((element) => {
  element.addEventListener('pointerenter', () => cursor.classList.add('big'))
  element.addEventListener('pointerleave', () => cursor.classList.remove('big'))
})

const lookTarget = new THREE.Vector3()
const smoothLook = new THREE.Vector3(0, 0, -10)
const parallax = new THREE.Vector2()
let smoothProgress = 0
let bend = 0

gsap.ticker.add((time) => {
  smoothProgress += (journey.progress - smoothProgress) * (reducedMotion ? 1 : 0.08)
  const travel = Math.min(smoothProgress * 0.97, 0.97)
  camera.position.copy(cameraPath.getPointAt(travel))
  parallax.lerp(pointer, 0.05)
  camera.position.x += parallax.x * 0.6
  camera.position.y -= parallax.y * 0.4
  lookTarget.copy(path.getPointAt(Math.min(travel + 0.035, 1)))
  smoothLook.lerp(lookTarget, 0.1)
  camera.lookAt(smoothLook)
  camera.updateMatrixWorld()

  ribbonMaterial.uniforms.uDraw.value = Math.min(travel + 0.06, 1)
  ribbonMaterial.uniforms.uTime.value = time
  scribbleMaterial.uniforms.uTime.value = time
  scribble.rotation.z = Math.sin(time * 0.3) * 0.04

  stations.forEach(({ object, side }, index) => {
    object.rotation.y = side * -0.35 + Math.sin(time * 0.6 + index) * 0.12 + parallax.x * 0.5
    object.rotation.x = Math.sin(time * 0.5 + index * 2) * 0.06 - parallax.y * 0.3
  })

  const velocity = reducedMotion ? 0 : lenis.velocity
  bend += (THREE.MathUtils.clamp(velocity * 0.03, -0.9, 0.9) - bend) * 0.12
  let activeCase = -1
  const workProgress = (travel - workStart) / (workEnd - workStart)
  const caseFloat = workProgress * (cases.length - 1)
  panels.forEach(({ material, mesh }, index) => {
    const offset = index - caseFloat
    const inRange = workProgress > -0.15 && workProgress < 1.15 && Math.abs(offset) < 1.6
    mesh.visible = inRange
    if (!inRange) return
    panelOffset.set(1.75 + Math.abs(offset) * 0.6, -offset * 2.9 - 0.1, -5.2 - Math.abs(offset) * 1.2)
    mesh.position.copy(camera.localToWorld(panelOffset))
    mesh.quaternion.copy(camera.quaternion)
    mesh.rotateY(-0.22 + parallax.x * 0.2)
    mesh.rotateX(offset * 0.25)
    material.uniforms.uReveal.value = THREE.MathUtils.clamp(1.6 - Math.abs(offset), 0, 1) * THREE.MathUtils.clamp((1.08 - workProgress) * 10, 0, 1)
    material.uniforms.uBend.value = bend + offset * 0.25
    if (Math.abs(offset) < 0.5) activeCase = index
  })
  caseItems.forEach((item, index) => item.classList.toggle('on', index === activeCase))

  cursorX(cursorPosition.x)
  cursorY(cursorPosition.y)
  composer.render()
})

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
  composer.setSize(innerWidth, innerHeight)
  ScrollTrigger.refresh()
})

document.fonts.ready.then(async () => {
  await applyIdentity('cobalt')
  revealHeadings()
  gsap.to(scribbleMaterial.uniforms.uDraw, { value: 1, duration: reducedMotion ? 0 : 3.2, ease: 'power2.inOut', delay: 0.3 })
  ScrollTrigger.refresh()
})
