import '@fontsource-variable/inter-tight'
import './a.css'
import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import RAPIER from '@dimforge/rapier3d-compat'
import {
  EffectComposer,
  RenderPass,
  EffectPass,
  ToneMappingEffect,
  ToneMappingMode,
  SMAAEffect,
  NoiseEffect,
  BlendFunction,
} from 'postprocessing'
import { N8AOPostPass } from 'n8ao'

type KeySpec = { units: number; legend: string; finish: Finish }
type Finish = 'white' | 'celeste' | 'graphite' | 'glass'
type Key = { mesh: THREE.Mesh; body: RAPIER.RigidBody }

const KEY_UNIT = 1
const KEY_HEIGHT = 0.52
const KEY_DEPTH = 0.94
const BACKGROUND = new THREE.Color('#eceff3')

const LEGENDS = ['⌘', 'K', '⇧', '⌥', 'esc', '↵', 'G', 'A', 'S', 'D', 'F', 'J', 'Z', '1', '2', '3', '?', '/', 'tab', '⌫', '←', '→', 'P', 'R', 'O', 'D', 'U', 'C', 'T']

const canvas = document.querySelector<HTMLCanvasElement>('#stage')!
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.outputColorSpace = THREE.SRGBColorSpace

const scene = new THREE.Scene()
scene.background = BACKGROUND

const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 80)
camera.position.set(-1.2, 13.5, 15.5)
const lookTarget = new THREE.Vector3(1.6, 0, 0.6)

function buildStudioEnvironment() {
  const studio = new THREE.Scene()
  studio.background = new THREE.Color('#2a2d33')
  const panel = (width: number, height: number, intensity: number, position: THREE.Vector3Tuple, tint = '#ffffff') => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(intensity), side: THREE.DoubleSide }),
    )
    mesh.position.set(...position)
    mesh.lookAt(0, 0, 0)
    studio.add(mesh)
  }
  panel(10, 10, 2.4, [0, 9, 2])
  panel(2, 12, 3.2, [-9, 3, 1])
  panel(2, 12, 1.6, [9, 2, -3])
  panel(14, 3, 1.2, [0, 2, 10])
  panel(6, 2, 0.9, [3, 1, -9], '#cfe3f6')
  const pmrem = new THREE.PMREMGenerator(renderer)
  const target = pmrem.fromScene(studio, 0.03)
  pmrem.dispose()
  return target.texture
}

scene.environment = buildStudioEnvironment()
scene.environmentIntensity = 0.9

const keyLight = new THREE.DirectionalLight('#ffffff', 2.2)
keyLight.position.set(-6, 14, 6)
keyLight.castShadow = true
keyLight.shadow.mapSize.set(2048, 2048)
keyLight.shadow.radius = 6
keyLight.shadow.blurSamples = 16
keyLight.shadow.bias = -0.0004
keyLight.shadow.normalBias = 0.02
Object.assign(keyLight.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 })
scene.add(keyLight)

const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.16, color: '#1b2430' }))
floor.rotation.x = -Math.PI / 2
floor.receiveShadow = true
scene.add(floor)

function roundedTaperedKey(units: number) {
  const width = units * KEY_UNIT - 0.06
  const segmentsX = Math.round(18 * units)
  const geometry = new THREE.BoxGeometry(width, KEY_HEIGHT, KEY_DEPTH, segmentsX, 10, 18)
  const position = geometry.attributes.position as THREE.BufferAttribute
  const radius = 0.1
  const inner = new THREE.Vector3(width / 2 - radius, KEY_HEIGHT / 2 - radius, KEY_DEPTH / 2 - radius)
  const vertex = new THREE.Vector3()
  const clamped = new THREE.Vector3()
  for (let index = 0; index < position.count; index++) {
    vertex.fromBufferAttribute(position, index)
    clamped.set(
      THREE.MathUtils.clamp(vertex.x, -inner.x, inner.x),
      THREE.MathUtils.clamp(vertex.y, -inner.y, inner.y),
      THREE.MathUtils.clamp(vertex.z, -inner.z, inner.z),
    )
    const offset = vertex.clone().sub(clamped)
    if (offset.lengthSq() > 0) vertex.copy(clamped.add(offset.normalize().multiplyScalar(radius)))
    const heightRatio = (vertex.y + KEY_HEIGHT / 2) / KEY_HEIGHT
    const taper = Math.pow(heightRatio, 1.3)
    vertex.x *= 1 - (0.2 / width) * taper
    vertex.z *= 1 - (0.24 / KEY_DEPTH) * taper
    vertex.z -= 0.04 * taper
    if (heightRatio > 0.9) {
      const spanX = (width - 0.2) / 2
      const spanZ = (KEY_DEPTH - 0.24) / 2
      const falloff = Math.max(0, 1 - (vertex.x * vertex.x) / (spanX * spanX) - ((vertex.z + 0.04) * (vertex.z + 0.04)) / (spanZ * spanZ))
      vertex.y -= 0.045 * falloff * ((heightRatio - 0.9) / 0.1)
    }
    position.setXYZ(index, vertex.x, vertex.y, vertex.z)
  }
  geometry.deleteAttribute('normal')
  geometry.deleteAttribute('uv')
  const merged = mergeVertices(geometry, 1e-4)
  merged.computeVertexNormals()
  const mergedPosition = merged.attributes.position as THREE.BufferAttribute
  const uv = new Float32Array(mergedPosition.count * 2)
  for (let index = 0; index < mergedPosition.count; index++) {
    uv[index * 2] = mergedPosition.getX(index) / width + 0.5
    uv[index * 2 + 1] = 0.5 - (mergedPosition.getZ(index) + 0.04) / KEY_DEPTH
  }
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  return { geometry: merged, width }
}

const FINISHES: Record<Finish, { base: string; ink: string }> = {
  white: { base: '#f4f5f6', ink: '#1a1d22' },
  celeste: { base: '#6fa8dc', ink: '#ffffff' },
  graphite: { base: '#1c1f24', ink: '#e9edf2' },
  glass: { base: '#ffffff', ink: '#2c5f8f' },
}

const legendTextures = new Map<string, THREE.CanvasTexture>()

function legendTexture(legend: string, finish: Finish, units: number) {
  const cacheKey = `${legend}|${finish}|${units}`
  const cached = legendTextures.get(cacheKey)
  if (cached) return cached
  const size = 256
  const surface = document.createElement('canvas')
  surface.width = Math.round(size * units)
  surface.height = size
  const context = surface.getContext('2d')!
  const palette = FINISHES[finish]
  context.fillStyle = finish === 'glass' ? '#ffffff' : palette.base
  context.fillRect(0, 0, surface.width, surface.height)
  context.fillStyle = palette.ink
  const isWord = legend.length > 1
  context.font = `${isWord ? 500 : 450} ${isWord ? 34 : 64}px "Inter Tight Variable"`
  context.textBaseline = 'middle'
  context.textAlign = isWord ? 'left' : 'center'
  const x = isWord ? surface.width * 0.27 : surface.width / 2
  const y = isWord ? size * 0.36 : size * 0.48
  context.fillText(legend, x, y)
  const texture = new THREE.CanvasTexture(surface)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
  legendTextures.set(cacheKey, texture)
  return texture
}

function keyMaterial(finish: Finish, legend: string, units: number) {
  const map = legendTexture(legend, finish, units)
  if (finish === 'glass') {
    return new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      map,
      transmission: 1,
      thickness: 0.6,
      roughness: 0.22,
      ior: 1.48,
      attenuationColor: new THREE.Color('#a9cdee'),
      attenuationDistance: 1.4,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    })
  }
  const roughness = finish === 'graphite' ? 0.32 : finish === 'celeste' ? 0.38 : 0.42
  return new THREE.MeshPhysicalMaterial({
    map,
    roughness,
    clearcoat: finish === 'graphite' ? 0.9 : 0.45,
    clearcoatRoughness: 0.18,
    sheen: 0.25,
    sheenRoughness: 0.6,
  })
}

function seededRandom(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

function buildKeySpecs(count: number, random: () => number): KeySpec[] {
  const pickFinish = (): Finish => {
    const roll = random()
    if (roll < 0.5) return 'white'
    if (roll < 0.74) return 'celeste'
    if (roll < 0.93) return 'graphite'
    return 'glass'
  }
  const specs: KeySpec[] = [
    { units: 1, legend: '⌘', finish: 'graphite' },
    { units: 1, legend: 'K', finish: 'celeste' },
    { units: 6.25, legend: '', finish: 'white' },
    { units: 2.25, legend: 'return', finish: 'celeste' },
    { units: 1.75, legend: 'shift', finish: 'graphite' },
    { units: 1.5, legend: 'tab', finish: 'white' },
  ]
  while (specs.length < count) {
    const roll = random()
    const units = roll < 0.82 ? 1 : roll < 0.92 ? 1.25 : 1.5
    specs.push({ units, legend: LEGENDS[Math.floor(random() * LEGENDS.length)], finish: pickFinish() })
  }
  return specs
}

await RAPIER.init()
const world = new RAPIER.World({ x: 0, y: -18, z: 0 })
world.createCollider(RAPIER.ColliderDesc.cuboid(60, 0.5, 60).setTranslation(0, -0.5, 0).setFriction(0.9))

const random = seededRandom(7)
const geometries = new Map<number, ReturnType<typeof roundedTaperedKey>>()
const keys: Key[] = []

function spawnKey(spec: KeySpec, position: THREE.Vector3, rotation: THREE.Euler) {
  if (!geometries.has(spec.units)) geometries.set(spec.units, roundedTaperedKey(spec.units))
  const { geometry, width } = geometries.get(spec.units)!
  const mesh = new THREE.Mesh(geometry, keyMaterial(spec.finish, spec.legend, spec.units))
  mesh.castShadow = spec.finish !== 'glass'
  mesh.receiveShadow = true
  scene.add(mesh)
  const quaternion = new THREE.Quaternion().setFromEuler(rotation)
  const body = world.createRigidBody(
    RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(position.x, position.y, position.z)
      .setRotation({ x: quaternion.x, y: quaternion.y, z: quaternion.z, w: quaternion.w })
      .setLinearDamping(0.15)
      .setAngularDamping(0.3),
  )
  world.createCollider(
    RAPIER.ColliderDesc.roundCuboid(width / 2 - 0.08, KEY_HEIGHT / 2 - 0.08, KEY_DEPTH / 2 - 0.08, 0.08)
      .setFriction(0.7)
      .setRestitution(0.18)
      .setDensity(1.2),
    body,
  )
  keys.push({ mesh, body })
}

const pileCenter = new THREE.Vector3(3.4, 0, 0.2)
buildKeySpecs(96, random).forEach((spec, index) => {
  const angle = random() * Math.PI * 2
  const spread = Math.sqrt(random()) * 3.4
  const position = new THREE.Vector3(
    pileCenter.x + Math.cos(angle) * spread * 1.3,
    1.2 + index * 0.22 + random() * 0.6,
    pileCenter.z + Math.sin(angle) * spread,
  )
  const flat = random() < 0.55
  const rotation = new THREE.Euler(
    flat ? (random() - 0.5) * 0.3 : (random() - 0.5) * Math.PI * 2,
    random() * Math.PI * 2,
    flat ? (random() - 0.5) * 0.3 : (random() - 0.5) * Math.PI * 2,
  )
  spawnKey(spec, position, rotation)
})

const settleSteps = Number(new URLSearchParams(location.search).get('settle') ?? 520)
for (let step = 0; step < settleSteps; step++) world.step()

const pusher = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, -5, 0))
world.createCollider(RAPIER.ColliderDesc.ball(0.7), pusher)

const pointer = new THREE.Vector2(10, 10)
const raycaster = new THREE.Raycaster()
const pushPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.55)
const pushTarget = new THREE.Vector3(0, -5, 0)
const pushCurrent = new THREE.Vector3(0, -5, 0)

addEventListener('pointermove', (event) => {
  pointer.set((event.clientX / innerWidth) * 2 - 1, -(event.clientY / innerHeight) * 2 + 1)
  raycaster.setFromCamera(pointer, camera)
  raycaster.ray.intersectPlane(pushPlane, pushTarget)
})

addEventListener('pointerdown', () => {
  keys.forEach(({ body }) => {
    const translation = body.translation()
    const distance = pushTarget.distanceTo(new THREE.Vector3(translation.x, translation.y, translation.z))
    if (distance < 3) {
      const strength = (3 - distance) * 1.6
      body.applyImpulse({ x: (translation.x - pushTarget.x) * strength * 0.3, y: strength * 2.2, z: (translation.z - pushTarget.z) * strength * 0.3 }, true)
      body.applyTorqueImpulse({ x: (random() - 0.5) * strength, y: (random() - 0.5) * strength, z: (random() - 0.5) * strength }, true)
    }
  })
})

const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType })
composer.addPass(new RenderPass(scene, camera))
const ambientOcclusion = new N8AOPostPass(scene, camera, innerWidth, innerHeight)
Object.assign(ambientOcclusion.configuration, {
  aoRadius: 0.9,
  distanceFalloff: 0.6,
  intensity: 2.4,
  aoSamples: 16,
  denoiseRadius: 8,
  color: new THREE.Color('#1a2533'),
})
composer.addPass(ambientOcclusion)
const grain = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY, premultiply: true })
grain.blendMode.opacity.value = 0.05
composer.addPass(new EffectPass(camera, new SMAAEffect(), new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grain))

function resize() {
  const width = innerWidth
  const height = innerHeight
  renderer.setSize(width, height, false)
  composer.setSize(width, height)
  camera.aspect = width / height
  const narrow = width < 760
  camera.position.set(narrow ? 2.2 : -1.2, narrow ? 20 : 13.5, narrow ? 19 : 15.5)
  lookTarget.set(narrow ? 3.2 : 1.6, 0, narrow ? 1.6 : 0.6)
  camera.lookAt(lookTarget)
  camera.updateProjectionMatrix()
}
resize()
addEventListener('resize', resize)

const parallax = new THREE.Vector2()
const timer = new THREE.Timer()

function syncMeshes() {
  keys.forEach(({ mesh, body }) => {
    const translation = body.translation()
    const rotation = body.rotation()
    mesh.position.set(translation.x, translation.y, translation.z)
    mesh.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w)
  })
}

function frame(time: number) {
  timer.update(time)
  const delta = Math.min(timer.getDelta(), 1 / 30)
  if (!reducedMotion) {
    pushCurrent.lerp(pushTarget, 0.35)
    pusher.setNextKinematicTranslation({ x: pushCurrent.x, y: pushCurrent.y, z: pushCurrent.z })
    world.timestep = delta || 1 / 60
    world.step()
    parallax.lerp(pointer.clone().clampScalar(-1, 1), 0.04)
    camera.position.x += (parallax.x * 0.6 - (camera.position.x - (innerWidth < 760 ? 2.2 : -1.2))) * 0.05
    camera.lookAt(lookTarget)
  }
  syncMeshes()
  composer.render(delta)
  requestAnimationFrame(frame)
}

syncMeshes()
requestAnimationFrame(frame)
