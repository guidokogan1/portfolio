import '@fontsource-variable/inter-tight'
import '@fontsource/jetbrains-mono/500.css'
import './lusion.css'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { EffectComposer, RenderPass, EffectPass, SMAAEffect } from 'postprocessing'
import { N8AOPostPass } from 'n8ao'
import RAPIER from '@dimforge/rapier3d-compat'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import Lenis from 'lenis'
import { darkTone, drawScreen, lightTone, type ScreenKind } from '../foco/screens'

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin)

const lenis = new Lenis({ lerp: 0.09 })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)

const canvas = document.querySelector<HTMLCanvasElement>('.scene')!
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.1

const scene = new THREE.Scene()
scene.background = new THREE.Color('#0d0e12')
const environment = new THREE.PMREMGenerator(renderer)
scene.environment = environment.fromScene(new RoomEnvironment(), 0.03).texture
scene.environmentIntensity = 0.85
const key = new THREE.DirectionalLight('#ffffff', 2.6)
key.position.set(-4, 6, 8)
const rim = new THREE.DirectionalLight('#9cc4ff', 1.2)
rim.position.set(6, -2, -4)
scene.add(key, rim)

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
camera.position.set(0, 0, 13)

const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType })
composer.addPass(new RenderPass(scene, camera))
const ambientOcclusion = new N8AOPostPass(scene, camera)
Object.assign(ambientOcclusion.configuration, { aoRadius: 1.4, distanceFalloff: 1.2, intensity: 3.2, aoSamples: 16, denoiseSamples: 8, denoiseRadius: 12, halfRes: true })
composer.addPass(ambientOcclusion)
composer.addPass(new EffectPass(camera, new SMAAEffect()))

function crossGeometry() {
  const arm = (axis: 'x' | 'y' | 'z') => {
    const geometry = new THREE.CylinderGeometry(0.3, 0.3, 1.5, 40, 1)
    if (axis === 'x') geometry.rotateZ(Math.PI / 2)
    if (axis === 'z') geometry.rotateX(Math.PI / 2)
    return geometry
  }
  return mergeGeometries([arm('x'), arm('y'), arm('z')])!
}

function tubeGeometry() {
  const shape = new THREE.Shape().absarc(0, 0, 0.42, 0, Math.PI * 2, false)
  shape.holes.push(new THREE.Path().absarc(0, 0, 0.17, 0, Math.PI * 2, true))
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.8, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 48 })
  geometry.translate(0, 0, -0.4)
  geometry.rotateX(Math.PI / 2)
  return geometry
}

const geometries = { cross: crossGeometry(), tube: tubeGeometry() }
const materials = [
  new THREE.MeshPhysicalMaterial({ color: '#e9eaee', roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
  new THREE.MeshPhysicalMaterial({ color: '#09090b', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 }),
  new THREE.MeshPhysicalMaterial({ color: '#3d7fe0', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
]

type Piece = { mesh: THREE.Mesh; body: RAPIER.RigidBody }

async function physics() {
  await RAPIER.init()
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 })
  const pieces: Piece[] = []
  const random = (min: number, max: number) => min + Math.random() * (max - min)
  for (let index = 0; index < 56; index++) {
    const kind = index % 3 === 0 ? 'tube' : 'cross'
    const material = materials[index % 7 < 3 ? 0 : index % 7 < 5 ? 1 : 2]
    const mesh = new THREE.Mesh(geometries[kind], material)
    const scale = random(1.15, 1.75)
    mesh.scale.setScalar(scale)
    scene.add(mesh)
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(random(-6, 6), random(-3, 3), random(-3, 1))
        .setRotation(new THREE.Quaternion().setFromEuler(new THREE.Euler(random(0, 6), random(0, 6), random(0, 6))))
        .setLinearDamping(1.4)
        .setAngularDamping(0.9),
    )
    if (kind === 'cross') {
      world.createCollider(RAPIER.ColliderDesc.cuboid(0.75 * scale, 0.3 * scale, 0.3 * scale).setRestitution(0.2), body)
      world.createCollider(RAPIER.ColliderDesc.cuboid(0.3 * scale, 0.75 * scale, 0.3 * scale).setRestitution(0.2), body)
      world.createCollider(RAPIER.ColliderDesc.cuboid(0.3 * scale, 0.3 * scale, 0.75 * scale).setRestitution(0.2), body)
    } else {
      world.createCollider(RAPIER.ColliderDesc.cylinder(0.45 * scale, 0.45 * scale).setRestitution(0.2), body)
    }
    pieces.push({ mesh, body })
  }

  const cursorBody = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, 0, 30))
  world.createCollider(RAPIER.ColliderDesc.ball(1.3), cursorBody)
  const raycaster = new THREE.Raycaster()
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
  const hit = new THREE.Vector3()
  const pointer = new THREE.Vector2(10, 10)
  canvas.addEventListener('pointermove', (event) => {
    const bounds = canvas.getBoundingClientRect()
    pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1)
  })
  canvas.addEventListener('pointerleave', () => pointer.set(10, 10))

  return () => {
    if (Math.abs(pointer.x) <= 1) {
      raycaster.setFromCamera(pointer, camera)
      raycaster.ray.intersectPlane(plane, hit)
      cursorBody.setNextKinematicTranslation({ x: hit.x, y: hit.y, z: 0.5 })
    } else {
      cursorBody.setNextKinematicTranslation({ x: 0, y: 0, z: 40 })
    }
    pieces.forEach(({ body }) => {
      const position = body.translation()
      const mass = body.mass()
      body.applyImpulse({ x: -position.x * 0.03 * mass, y: -position.y * 0.07 * mass, z: -(position.z + 1.5) * 0.08 * mass }, true)
    })
    world.step()
    pieces.forEach(({ mesh, body }) => {
      const position = body.translation()
      const rotation = body.rotation()
      mesh.position.set(position.x, position.y, position.z)
      mesh.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w)
    })
  }
}

function resize() {
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  renderer.setSize(width, height, false)
  composer.setSize(width, height)
  camera.aspect = width / height
  camera.updateProjectionMatrix()
}

function featured() {
  const items: { title: string; tag: string; kind: ScreenKind; color: string; dark: boolean }[] = [
    { title: 'Agent console', tag: 'Product · Agents', kind: 'agents', color: '#1d2f5c', dark: true },
    { title: 'Account search', tag: 'Search · Data', kind: 'accounts', color: '#cfd8f6', dark: false },
  ]
  const grid = document.querySelector<HTMLElement>('.featured-grid')!
  const scale = Math.min(window.devicePixelRatio, 2)
  const painters = items.map((item, index) => {
    const figure = document.createElement('figure')
    figure.innerHTML = `<canvas></canvas><figcaption>${item.title}<span>${item.tag}</span></figcaption>`
    grid.append(figure)
    const target = figure.querySelector('canvas')!
    const context = target.getContext('2d')!
    return (time: number) => {
      const width = target.clientWidth
      const height = target.clientHeight
      if (target.width !== Math.round(width * scale)) {
        target.width = Math.round(width * scale)
        target.height = Math.round(height * scale)
      }
      context.setTransform(scale, 0, 0, scale, 0, 0)
      context.fillStyle = item.color
      context.fillRect(0, 0, width, height)
      const screenWidth = width * 0.86
      drawScreen(context, { x: width * 0.1, y: height * 0.14, width: screenWidth, height: screenWidth * 0.64 }, time + index, true, item.kind, item.dark ? darkTone : lightTone)
    }
  })
  gsap.ticker.add((time) => painters.forEach((paint) => paint(time)))
}

function scroll() {
  gsap.to('.frame', { scale: 0.92, borderRadius: 28, ease: 'none', scrollTrigger: { trigger: '.stage', start: 'top top', end: 'bottom top', scrub: true } })
  gsap.from('.statement .line > span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.statement', start: 'top 75%' } })
  gsap.fromTo('.arc path', { drawSVG: '0%' }, { drawSVG: '100%', ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top 70%', end: 'bottom 60%', scrub: true } })
  gsap.from('.statement-side', { opacity: 0, y: 30, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.statement-side', start: 'top 85%' } })
}

async function start() {
  resize()
  window.addEventListener('resize', resize)
  const step = await physics()
  gsap.ticker.add(() => {
    step()
    composer.render()
  })
  await document.fonts.ready
  gsap.from('.frame', { clipPath: 'inset(50% 50% 50% 50% round 16px)', duration: 1.6, ease: 'expo.inOut' })
  gsap.from('.logo, .actions > *, .markers > *', { opacity: 0, y: 10, duration: 0.9, ease: 'power3.out', stagger: 0.04, delay: 0.6 })
  featured()
  scroll()
}

start()
