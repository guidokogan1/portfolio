import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export type SwarmPiece = { geometry: THREE.BufferGeometry; material: THREE.Material }

export type SwarmOptions = {
  canvas: HTMLCanvasElement
  background: string | THREE.Texture
  pieces: SwarmPiece[]
  homes: THREE.Vector3[]
  scale: [number, number]
  cameraZ: number
}

type Particle = {
  mesh: THREE.InstancedMesh
  slot: number
  home: THREE.Vector3
  scatter: THREE.Vector3
  position: THREE.Vector3
  push: THREE.Vector3
  spin: THREE.Vector3
  phase: number
  delay: number
  scale: number
}

const random = (min: number, max: number) => min + Math.random() * (max - min)
const smooth = (value: number) => value * value * (3 - 2 * value)

export function createSwarm(options: SwarmOptions) {
  const { canvas } = options
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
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
  const bounds = { width: 1, height: 1 }

  function resize() {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    bounds.height = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
    bounds.width = bounds.height * camera.aspect
  }
  resize()
  new ResizeObserver(resize).observe(canvas)

  const perPiece = Math.ceil(options.homes.length / options.pieces.length)
  const meshes = options.pieces.map(({ geometry, material }) => {
    const mesh = new THREE.InstancedMesh(geometry, material, perPiece)
    mesh.count = 0
    mesh.frustumCulled = false
    scene.add(mesh)
    return mesh
  })

  const particles: Particle[] = options.homes.map((home, index) => {
    const mesh = meshes[index % meshes.length]
    const slot = mesh.count++
    return {
      mesh,
      slot,
      home,
      scatter: new THREE.Vector3(),
      position: new THREE.Vector3(random(-bounds.width * 0.5, bounds.width * 0.5), random(-bounds.height * 0.5, bounds.height * 0.5), random(-3, 1)),
      push: new THREE.Vector3(),
      spin: new THREE.Vector3(random(-0.6, 0.6), random(-0.6, 0.6), random(-0.4, 0.4)),
      phase: random(0, Math.PI * 2),
      delay: random(0, 0.35),
      scale: random(...options.scale),
    }
  })

  function rescatter() {
    particles.forEach((particle) => particle.scatter.set(random(-bounds.width * 0.46, bounds.width * 0.46), random(-bounds.height * 0.1, bounds.height * 0.42), random(-2.4, 0.6)))
  }
  rescatter()

  const state = { order: 0 }
  const finger = { active: false, point: new THREE.Vector3(), ndc: new THREE.Vector2() }
  const raycaster = new THREE.Raycaster()
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
  const target = canvas.parentElement ?? canvas
  const track = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    finger.ndc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
    raycaster.setFromCamera(finger.ndc, camera)
    raycaster.ray.intersectPlane(plane, finger.point)
    finger.active = true
  }
  target.addEventListener('pointerdown', track)
  target.addEventListener('pointermove', (event) => event.pointerType !== 'mouse' || event.buttons ? track(event) : undefined)
  const release = () => (finger.active = false)
  window.addEventListener('pointerup', release)
  window.addEventListener('pointercancel', release)

  const matrix = new THREE.Matrix4()
  const rotation = new THREE.Quaternion()
  const tumble = new THREE.Euler()
  const upright = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, 0.3, 0))
  const size = new THREE.Vector3()
  const goal = new THREE.Vector3()
  const away = new THREE.Vector3()
  let elapsed = 0
  let last = performance.now()

  function step() {
    const now = performance.now()
    const delta = Math.min(0.05, (now - last) / 1000)
    last = now
    elapsed += delta
    const follow = 1 - Math.exp(-delta * 5)
    const settle = Math.exp(-delta * 2.6)
    particles.forEach((particle) => {
      const local = smooth(THREE.MathUtils.clamp((state.order * 1.35 - particle.delay) / 1, 0, 1))
      const wander = 1 - local
      goal.set(
        particle.scatter.x + Math.sin(elapsed * 0.45 + particle.phase) * 0.35 * wander,
        particle.scatter.y + Math.cos(elapsed * 0.37 + particle.phase * 1.3) * 0.35 * wander,
        particle.scatter.z + Math.sin(elapsed * 0.3 + particle.phase * 0.7) * 0.3 * wander,
      )
      goal.lerp(particle.home, local)
      if (finger.active) {
        away.subVectors(particle.position, finger.point)
        away.z = 0
        const distance = away.length()
        if (distance < 1.4 && distance > 0.0001) particle.push.addScaledVector(away.normalize(), (1.4 - distance) * delta * 9 * (1 - local * 0.7))
      }
      particle.push.multiplyScalar(settle)
      particle.position.lerp(goal, follow).addScaledVector(particle.push, delta * 4)
      tumble.set(particle.phase + elapsed * particle.spin.x, particle.phase * 1.7 + elapsed * particle.spin.y, particle.phase * 0.6 + elapsed * particle.spin.z)
      rotation.setFromEuler(tumble).slerp(upright, local)
      size.setScalar(particle.scale * (1 - local * 0.28))
      matrix.compose(particle.position, rotation, size)
      particle.mesh.setMatrixAt(particle.slot, matrix)
    })
    meshes.forEach((mesh) => (mesh.instanceMatrix.needsUpdate = true))
    renderer.render(scene, camera)
  }

  return { step, rescatter, state, bounds }
}
