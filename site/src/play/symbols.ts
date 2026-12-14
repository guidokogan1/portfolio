import * as THREE from 'three'
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js'
import { Font } from 'three/examples/jsm/loaders/FontLoader.js'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { glossy, type Shape } from './materials'
import { cursorShape } from './shapes'
import claudeSvg from './icons/claude.svg?raw'
import cursorSvg from './icons/cursor.svg?raw'

export type SymbolKey = 'g' | 'k' | 'pointer' | 'pen' | 'frame' | 'code' | 'braces' | 'claude' | 'cursor'

export const meanings: Record<SymbolKey, { title: string; text: string }> = {
  g: { title: 'G', text: 'Half of my initials. The signature on everything below.' },
  k: { title: 'K', text: 'The other half. Guido Kogan, product designer from Buenos Aires.' },
  pointer: { title: 'The pointer', text: 'Design. Every project starts with me pushing pixels around.' },
  pen: { title: 'The pen', text: 'Craft. Curves, spacing and the details nobody asks for.' },
  frame: { title: 'The frame', text: 'Systems. Brands and design systems that scale into pieces.' },
  code: { title: 'The tag', text: 'Code. I build what I design and take it to production.' },
  braces: { title: 'The braces', text: 'Real data. Real content and real states, never lorem ipsum.' },
  claude: { title: 'Claude', text: 'The agents I direct every day. They write, I decide.' },
  cursor: { title: 'Cursor', text: 'Where design and code meet, on the same screen.' },
}

export type SymbolShape = Shape & { key: SymbolKey }

function penShape() {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.8)
  shape.lineTo(-0.5, 0.05)
  shape.lineTo(-0.32, 0.5)
  shape.lineTo(0.32, 0.5)
  shape.lineTo(0.5, 0.05)
  shape.closePath()
  shape.holes.push(new THREE.Path().absarc(0, 0.02, 0.12, 0, Math.PI * 2, true))
  const top = new THREE.Shape()
  top.moveTo(-0.36, 0.6)
  top.lineTo(0.36, 0.6)
  top.lineTo(0.36, 0.78)
  top.lineTo(-0.36, 0.78)
  top.closePath()
  return [shape, top]
}

function frameShape() {
  const outer = 0.62
  const inner = 0.44
  const shape = new THREE.Shape()
  shape.moveTo(-outer, -outer)
  shape.lineTo(outer, -outer)
  shape.lineTo(outer, outer)
  shape.lineTo(-outer, outer)
  shape.closePath()
  const hole = new THREE.Path()
  hole.moveTo(-inner, -inner)
  hole.lineTo(-inner, inner)
  hole.lineTo(inner, inner)
  hole.lineTo(inner, -inner)
  hole.closePath()
  shape.holes.push(hole)
  return [shape]
}

function svgShapes(source: string, size: number) {
  const data = new SVGLoader().parse(source)
  const shapes = data.paths.flatMap((path) => SVGLoader.createShapes(path))
  const matrix = new THREE.Matrix3().makeScale(size / 24, -size / 24)
  return shapes.map((shape) => {
    const points = shape.extractPoints(24)
    const transform = (list: THREE.Vector2[]) => list.map((point) => point.clone().applyMatrix3(matrix))
    const result = new THREE.Shape(transform(points.shape))
    points.holes.forEach((hole) => result.holes.push(new THREE.Path(transform(hole))))
    return result
  })
}

export async function symbols(colors: Partial<Record<SymbolKey, string>>, fallback: string[]): Promise<SymbolShape[]> {
  const data = await new TTFLoader().loadAsync('fonts/inter-tight-500.ttf')
  const font = new Font(data)
  const sources: Record<SymbolKey, () => THREE.Shape[]> = {
    g: () => font.generateShapes('G', 1.25),
    k: () => font.generateShapes('K', 1.25),
    pointer: () => [cursorShape()],
    pen: penShape,
    frame: frameShape,
    code: () => font.generateShapes('</>', 0.95),
    braces: () => font.generateShapes('{}', 1.15),
    claude: () => svgShapes(claudeSvg, 1.35),
    cursor: () => svgShapes(cursorSvg, 1.3),
  }
  return (Object.keys(sources) as SymbolKey[]).map((key, index) => {
    const geometry = new THREE.ExtrudeGeometry(sources[key](), { depth: 0.36, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.03, bevelSegments: 4, curveSegments: 16 })
    geometry.center()
    const material = glossy(colors[key] ?? fallback[index % fallback.length], 0.24)
    const points = geometry.attributes.position.array as Float32Array
    return {
      key,
      object: () => {
        const mesh = new THREE.Mesh(geometry, material)
        mesh.userData.symbol = key
        return mesh
      },
      colliders: (scale: number, rapier) => {
        const scaled = new Float32Array(points.length)
        for (let point = 0; point < points.length; point++) scaled[point] = points[point] * scale
        return [rapier.ColliderDesc.convexHull(scaled)!]
      },
    }
  })
}
