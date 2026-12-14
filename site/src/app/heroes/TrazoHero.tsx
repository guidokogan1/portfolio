import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { SoftShadows, Text } from '@react-three/drei'
import { easing } from 'maath'
import { trazo } from '../../system/tokens'
import { Studio } from '../studio'
import { snapshotState } from '../snapshot'

const { color, type, motion } = trazo

const GESTURE: THREE.Vector3Tuple[] = [
  [-6.4, -2.6, 1.2],
  [-4.6, -0.4, 1.6],
  [-3.2, 1.9, 2.0],
  [-1.6, 2.5, 2.3],
  [-0.6, 1.2, 2.5],
  [-1.6, -0.2, 2.2],
  [-2.6, 0.6, 1.8],
  [-1.2, 1.5, 1.6],
  [1.0, 0.9, 1.9],
  [2.6, -0.6, 2.4],
  [2.0, -1.9, 2.2],
  [0.4, -1.5, 1.8],
  [1.6, -0.6, 1.5],
  [3.8, -0.9, 1.9],
  [5.4, -2.2, 2.3],
  [6.8, -1.6, 1.8],
]

const NIB = new THREE.Vector3(Math.cos(Math.PI / 4), Math.sin(Math.PI / 4), 0)

function buildStroke(segments = 720, halfWidth = 0.24, depth = 0.05) {
  const curve = new THREE.CatmullRomCurve3(GESTURE.map((point) => new THREE.Vector3(...point)), false, 'centripetal', 0.5)
  const ring = 8
  const positions: number[] = []
  const indices: number[] = []
  const tangent = new THREE.Vector3()
  const nib = new THREE.Vector3()
  const thickness = new THREE.Vector3()
  for (let index = 0; index <= segments; index++) {
    const t = index / segments
    const point = curve.getPointAt(t)
    curve.getTangentAt(t, tangent)
    const taper = Math.min(1, t * 9) * Math.min(1, (1 - t) * 6)
    nib.copy(NIB).setZ(Math.sin(t * Math.PI * 3) * 0.55).normalize()
    const pressure = 0.35 + 0.65 * tangent.clone().normalize().cross(nib).length()
    const width = halfWidth * pressure * (0.25 + 0.75 * taper)
    thickness.crossVectors(tangent, nib).normalize().multiplyScalar(depth * (0.4 + 0.6 * taper))
    for (let corner = 0; corner < ring; corner++) {
      const angle = (corner / ring) * Math.PI * 2
      const offset = nib
        .clone()
        .multiplyScalar(Math.cos(angle) * width)
        .add(thickness.clone().multiplyScalar(Math.sin(angle)))
      positions.push(point.x + offset.x, point.y + offset.y, point.z + offset.z)
    }
  }
  for (let index = 0; index < segments; index++) {
    for (let corner = 0; corner < ring; corner++) {
      const current = index * ring + corner
      const next = index * ring + ((corner + 1) % ring)
      indices.push(current, current + ring, next, next, current + ring, next + ring)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return { geometry, indicesPerSegment: ring * 6, segments }
}

export function cubicBezier(x1: number, y1: number, x2: number, y2: number, x: number) {
  let t = x
  for (let iteration = 0; iteration < 6; iteration++) {
    const currentX = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t ** 2 * x2 + t ** 3 - x
    const slope = 3 * (1 - t) ** 2 * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t ** 2 * (1 - x2)
    if (Math.abs(slope) < 1e-6) break
    t = THREE.MathUtils.clamp(t - currentX / slope, 0, 1)
  }
  return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t ** 2 * y2 + t ** 3
}

function Stroke() {
  const { geometry, indicesPerSegment, segments } = useMemo(() => buildStroke(), [])
  const start = useRef(-1)
  const ease = useMemo(() => {
    const [x1, y1, x2, y2] = motion.curves.enter.split(',').map(Number)
    return (t: number) => cubicBezier(x1, y1, x2, y2, t)
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame(({ clock }) => {
    if (start.current < 0) start.current = clock.elapsedTime + 0.5
    const raw = THREE.MathUtils.clamp((clock.elapsedTime - start.current) / motion.durations.scene, 0, 1)
    const drawn = Math.max(1, Math.floor(ease(raw) * segments))
    geometry.setDrawRange(0, drawn * indicesPerSegment)
  })
  return (
    <mesh geometry={geometry} castShadow>
      <meshPhysicalMaterial
        color={color.deep}
        roughness={0.16}
        metalness={0.05}
        clearcoat={1}
        clearcoatRoughness={0.06}
        sheen={1}
        sheenColor={color.accent}
        sheenRoughness={0.28}
        iridescence={0.35}
        iridescenceIOR={1.3}
      />
    </mesh>
  )
}

export function TrazoHero() {
  const rig = useRef<THREE.Group>(null!)
  const name = useRef<THREE.Mesh>(null!)
  useFrame(({ pointer }, delta) => {
    name.current.visible = !snapshotState.hideName
    easing.dampE(rig.current.rotation, [-pointer.y * 0.05, pointer.x * 0.07, 0], 0.5, delta)
  })
  return (
    <>
      <color attach="background" args={[color.background]} />
      <SoftShadows size={28} samples={14} focus={0.5} />
      <Studio intensity={0.7} tint="#cfe2f5" />
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[-5, 7, 9]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <mesh receiveShadow>
        <planeGeometry args={[60, 40]} />
        <meshStandardMaterial color={color.background} roughness={0.95} />
      </mesh>
      <Text
        ref={name}
        font={type.display.file}
        fontSize={2.25}
        letterSpacing={-0.03}
        color={color.ink}
        anchorX="center"
        anchorY="middle"
        position={[0, 0.05, 0.02]}
        receiveShadow
      >
        Guido Kogan
      </Text>
      <group ref={rig} scale={0.86} position={[0.2, 0.1, 0]}>
        <Stroke />
      </group>
    </>
  )
}
