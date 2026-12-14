import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { EffectComposer, RenderPass, EffectPass, SMAAEffect } from 'postprocessing'
import { N8AOPostPass } from 'n8ao'
import RAPIER from '@dimforge/rapier3d-compat'

import type { Shape } from './materials'

export { glossy, holeMaterial, type Shape } from './materials'

export type Mode = 'cluster' | 'fall' | 'swarm'

export type StageOptions = {
  canvas: HTMLCanvasElement
  background: string | THREE.Texture
  shapes: Shape[]
  count: number
  scale: [number, number]
  mode: Mode
  cameraZ: number
  homes?: THREE.Vector3[]
}

export type Body = { object: THREE.Object3D; body: RAPIER.RigidBody; home: THREE.Vector3 }


export async function createStage(options: StageOptions) {
  const { canvas } = options
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08

  const scene = new THREE.Scene()
  scene.background = typeof options.background === 'string' ? new THREE.Color(options.background) : options.background
  const environment = new THREE.PMREMGenerator(renderer)
  scene.environment = environment.fromScene(new RoomEnvironment(), 0.03).texture
  scene.environmentIntensity = 0.85
  const key = new THREE.DirectionalLight('#ffffff', 2.4)
  key.position.set(-4, 7, 8)
  const fill = new THREE.DirectionalLight('#a9c9f5', 0.9)
  fill.position.set(6, -3, -2)
  scene.add(key, fill)

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
  camera.position.set(0, 0, options.cameraZ)

  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType })
  composer.addPass(new RenderPass(scene, camera))
  const occlusion = new N8AOPostPass(scene, camera)
  Object.assign(occlusion.configuration, { aoRadius: 1.3, distanceFalloff: 1.2, intensity: 3, aoSamples: 16, denoiseSamples: 8, denoiseRadius: 12, halfRes: true })
  composer.addPass(occlusion)
  composer.addPass(new EffectPass(camera, new SMAAEffect()))

  await RAPIER.init()
  const world = new RAPIER.World({ x: 0, y: options.mode === 'fall' ? -16 : 0, z: 0 })
  const bounds = { width: 10, height: 6 }
  const walls: RAPIER.RigidBody[] = []

  function viewSize() {
    const height = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
    return { width: height * camera.aspect, height }
  }

  function buildWalls() {
    walls.forEach((wall) => world.removeRigidBody(wall))
    walls.length = 0
    if (options.mode !== 'fall') return
    const { width, height } = viewSize()
    const make = (x: number, y: number, halfWidth: number, halfHeight: number, halfDepth: number, z = 0) => {
      const wall = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, z))
      world.createCollider(RAPIER.ColliderDesc.cuboid(halfWidth, halfHeight, halfDepth).setFriction(0.8), wall)
      walls.push(wall)
    }
    make(0, -height / 2 - 0.5, width, 0.5, 4)
    make(-width / 2 - 0.5, 0, 0.5, height * 2, 4)
    make(width / 2 + 0.5, 0, 0.5, height * 2, 4)
    make(0, 0, width, height * 2, 0.5, -2.6)
    make(0, 0, width, height * 2, 0.5, 2.2)
  }

  function resize() {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    renderer.setSize(width, height, false)
    composer.setSize(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    Object.assign(bounds, viewSize())
    buildWalls()
  }
  resize()
  window.addEventListener('resize', resize)

  const random = (min: number, max: number) => min + Math.random() * (max - min)
  const bodies: Body[] = []
  for (let index = 0; index < options.count; index++) {
    const shape = options.shapes[index % options.shapes.length]
    const object = shape.object()
    const scale = random(...options.scale)
    object.scale.setScalar(scale)
    scene.add(object)
    const spawn =
      options.mode === 'fall'
        ? new THREE.Vector3(random(-bounds.width * 0.4, bounds.width * 0.4), bounds.height * 0.6 + index * 0.55, random(-1.2, 1))
        : new THREE.Vector3(random(-bounds.width * 0.4, bounds.width * 0.4), random(-bounds.height * 0.35, bounds.height * 0.35), random(-2, 1))
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(spawn.x, spawn.y, spawn.z)
        .setRotation(new THREE.Quaternion().setFromEuler(new THREE.Euler(random(0, 6), random(0, 6), random(0, 6))))
        .setLinearDamping(options.mode === 'fall' ? 0.2 : 1.3)
        .setAngularDamping(options.mode === 'fall' ? 0.3 : 0.9)
        .setCcdEnabled(options.mode === 'fall'),
    )
    shape.colliders(scale, RAPIER).forEach((collider) => world.createCollider(collider.setRestitution(0.25).setFriction(0.6), body))
    bodies.push({ object, body, home: options.homes?.[index] ?? new THREE.Vector3() })
  }

  const cursorBody = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, 0, 40))
  world.createCollider(RAPIER.ColliderDesc.ball(1.1), cursorBody)
  const raycaster = new THREE.Raycaster()
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
  const hit = new THREE.Vector3()
  const pointer = new THREE.Vector2(10, 10)
  const previousHit = new THREE.Vector3()
  const state = { order: 0, pointerInside: false }
  const scatter = bodies.map(() => new THREE.Vector3())
  function rescatter() {
    scatter.forEach((point) => point.set(random(-bounds.width * 0.46, bounds.width * 0.46), random(-bounds.height * 0.4, bounds.height * 0.4), random(-2.2, 0.8)))
  }
  rescatter()

  const target = canvas.parentElement ?? canvas
  target.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect()
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
    state.pointerInside = Math.abs(pointer.x) <= 1 && Math.abs(pointer.y) <= 1
  })
  target.addEventListener('pointerleave', () => (state.pointerInside = false))
  target.addEventListener('pointerdown', () => {
    if (options.mode !== 'fall') return
    raycaster.setFromCamera(pointer, camera)
    raycaster.ray.intersectPlane(plane, hit)
    bodies.forEach(({ body }) => {
      const position = body.translation()
      const distance = Math.hypot(position.x - hit.x, position.y - hit.y)
      if (distance > 3.2) return
      const strength = (3.2 - distance) * body.mass() * 2.6
      body.applyImpulse({ x: (position.x - hit.x) * strength * 0.5, y: strength * 1.4, z: 0 }, true)
      body.applyTorqueImpulse({ x: random(-1, 1) * strength * 0.3, y: random(-1, 1) * strength * 0.3, z: random(-1, 1) * strength * 0.3 }, true)
    })
  })

  function step(time: number) {
    if (state.pointerInside) {
      raycaster.setFromCamera(pointer, camera)
      raycaster.ray.intersectPlane(plane, hit)
      cursorBody.setNextKinematicTranslation({ x: hit.x, y: hit.y, z: 0.3 })
      previousHit.copy(hit)
    } else {
      cursorBody.setNextKinematicTranslation({ x: 0, y: 0, z: 40 })
    }
    bodies.forEach(({ body, home }, index) => {
      const position = body.translation()
      const mass = body.mass()
      if (options.mode === 'cluster') {
        body.applyImpulse({ x: -position.x * 0.03 * mass, y: -position.y * 0.07 * mass, z: -(position.z + 1.5) * 0.08 * mass }, true)
      }
      if (options.mode === 'swarm') {
        const wander = new THREE.Vector3(Math.sin(time * 0.4 + index * 1.7), Math.cos(time * 0.33 + index * 2.3), Math.sin(time * 0.27 + index)).multiplyScalar(0.012 * mass)
        const spot = scatter[index]
        const free = new THREE.Vector3((spot.x - position.x) * 0.012, (spot.y - position.y) * 0.012, (spot.z - position.z) * 0.02).multiplyScalar(mass).add(wander)
        const ordered = new THREE.Vector3(home.x - position.x, home.y - position.y, home.z - position.z).multiplyScalar(0.09 * mass)
        const impulse = free.lerp(ordered, state.order)
        body.applyImpulse(impulse, true)
        if (state.order > 0.5) {
          const rotation = body.rotation()
          const current = new THREE.Quaternion(rotation.x, rotation.y, rotation.z, rotation.w)
          current.slerp(new THREE.Quaternion(), 0.1 * state.order)
          body.setRotation(current, true)
          const pull = 0.14 * (state.order - 0.5) * 2
          body.setTranslation({ x: position.x + (home.x - position.x) * pull, y: position.y + (home.y - position.y) * pull, z: position.z + (home.z - position.z) * pull }, true)
          body.setLinvel({ x: 0, y: 0, z: 0 }, true)
          body.setAngvel({ x: 0, y: 0, z: 0 }, true)
          body.setLinearDamping(1.3 + state.order * 4)
        } else {
          body.setLinearDamping(1.3)
        }
      }
    })
    world.step()
    bodies.forEach(({ object, body }) => {
      const position = body.translation()
      const rotation = body.rotation()
      object.position.set(position.x, position.y, position.z)
      object.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w)
    })
    composer.render()
  }

  function nudge(strength: number) {
    bodies.forEach(({ body }) => {
      const mass = body.mass()
      body.applyImpulse({ x: random(-0.3, 0.3) * strength * mass, y: random(0.6, 1) * strength * mass, z: 0 }, true)
      body.applyTorqueImpulse({ x: random(-1, 1) * strength * mass * 0.05, y: random(-1, 1) * strength * mass * 0.05, z: random(-1, 1) * strength * mass * 0.05 }, true)
    })
  }

  return { step, nudge, rescatter, state, bounds, camera, scene, bodies }
}
