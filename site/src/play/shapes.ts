import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js'
import { Font } from 'three/examples/jsm/loaders/FontLoader.js'
import { glossy, holeMaterial, type Shape } from './materials'
import type { Rapier } from './materials'

const radius = 0.3
const up = new THREE.Vector3(0, 1, 0)

type Arm = { direction: THREE.Vector3; length: number }

function armGeometry({ direction, length }: Arm) {
  const geometry = new THREE.CylinderGeometry(radius, radius, length, 40, 1)
  geometry.translate(0, length / 2, 0)
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, direction))
  return geometry
}

function holeGeometry({ direction, length }: Arm) {
  const geometry = new THREE.CircleGeometry(radius * 0.55, 32)
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, length + 0.002, 0)
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, direction))
  return geometry
}

function armColliders(arms: Arm[], scale: number, rapier: Rapier) {
  return arms.map(({ direction, length }) => {
    const half = (length / 2) * scale
    const extents = [direction.x, direction.y, direction.z].map((component) => (Math.abs(component) > 0.5 ? half : radius * scale))
    const center = direction.clone().multiplyScalar(half)
    return rapier.ColliderDesc.cuboid(extents[0], extents[1], extents[2]).setTranslation(center.x, center.y, center.z)
  })
}

function fitting(arms: Arm[], color: string): Shape {
  const body = mergeGeometries(arms.map(armGeometry))!
  const holes = mergeGeometries(arms.map(holeGeometry))!
  const material = glossy(color)
  return {
    object: () => {
      const group = new THREE.Group()
      group.add(new THREE.Mesh(body, material), new THREE.Mesh(holes, holeMaterial))
      return group
    },
    colliders: (scale, rapier) => armColliders(arms, scale, rapier),
  }
}

const X = new THREE.Vector3(1, 0, 0)
const Y = new THREE.Vector3(0, 1, 0)
const Z = new THREE.Vector3(0, 0, 1)
const negative = (vector: THREE.Vector3) => vector.clone().negate()

export function connectors(colors: string[]): Shape[] {
  const layouts: Arm[][] = [
    [X, negative(X), Y, negative(Y)].map((direction) => ({ direction, length: 0.75 })),
    [X, negative(X), Y, negative(Y), Z, negative(Z)].map((direction) => ({ direction, length: 0.72 })),
    [X, negative(X), Y].map((direction) => ({ direction, length: 0.75 })),
    [Y, negative(Y)].map((direction) => ({ direction, length: 0.7 })),
    [X, Y].map((direction) => ({ direction, length: 0.75 })),
  ]
  return colors.flatMap((color) => layouts.map((arms) => fitting(arms, color)))
}

export async function glyphs(characters: string[], colors: string[]): Promise<Shape[]> {
  const data = await new TTFLoader().loadAsync('fonts/inter-tight-500.ttf')
  const font = new Font(data)
  const geometries = characters.map((character) => {
    const shapes = character === 'cursor' ? [cursorShape()] : font.generateShapes(character, 1.25)
    const geometry = new THREE.ExtrudeGeometry(shapes, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 5, curveSegments: 18 })
    geometry.center()
    return geometry
  })
  return colors.flatMap((color) =>
    geometries.map((geometry) => {
      const material = glossy(color, 0.24)
      const points = geometry.attributes.position.array as Float32Array
      return {
        object: () => new THREE.Mesh(geometry, material),
        colliders: (scale: number, rapier: Rapier) => {
          const scaled = new Float32Array(points.length)
          for (let point = 0; point < points.length; point++) scaled[point] = points[point] * scale
          return [rapier.ColliderDesc.convexHull(scaled)!]
        },
      }
    }),
  )
}

export function cursorShape() {
  const shape = new THREE.Shape()
  const points: [number, number][] = [
    [0, 0],
    [0, -1.25],
    [0.3, -0.95],
    [0.52, -1.42],
    [0.72, -1.33],
    [0.5, -0.88],
    [0.9, -0.88],
  ]
  shape.moveTo(points[0][0], points[0][1])
  points.slice(1).forEach(([x, y]) => shape.lineTo(x, y))
  shape.closePath()
  return shape
}

export function agents(colors: string[]): Shape[] {
  const capsule = new THREE.CapsuleGeometry(0.34, 0.55, 10, 32)
  const sphere = new THREE.SphereGeometry(0.42, 40, 24)
  const disc = new THREE.CylinderGeometry(0.5, 0.5, 0.26, 48)
  return colors.flatMap((color) => {
    const material = glossy(color, 0.22)
    return [
      { object: () => new THREE.Mesh(capsule, material), colliders: (scale: number, rapier: Rapier) => [rapier.ColliderDesc.capsule(0.275 * scale, 0.34 * scale)] },
      { object: () => new THREE.Mesh(sphere, material), colliders: (scale: number, rapier: Rapier) => [rapier.ColliderDesc.ball(0.42 * scale)] },
      { object: () => new THREE.Mesh(disc, material), colliders: (scale: number, rapier: Rapier) => [rapier.ColliderDesc.cylinder(0.13 * scale, 0.5 * scale)] },
    ]
  })
}
