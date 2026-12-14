import { getStroke } from 'perfect-freehand'

const SVG = 'http://www.w3.org/2000/svg'

export type Point = [number, number]

export function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

export function cursive(seed: number, box: { x: number; y: number; width: number; height: number }, loops = 6) {
  const random = seeded(seed)
  const phase = random() * Math.PI * 2
  const radii = Array.from({ length: loops + 2 }, () => 0.55 + random() * 0.6)
  const points: Point[] = []
  const count = 700
  for (let index = 0; index <= count; index++) {
    const t = index / count
    const loopPosition = t * loops
    const loopIndex = Math.floor(loopPosition)
    const blend = loopPosition - loopIndex
    const radius = box.height * 0.22 * (radii[loopIndex] * (1 - blend) + radii[loopIndex + 1] * blend)
    const angle = t * loops * Math.PI * 2 + phase
    points.push([
      box.x + box.width * t + Math.cos(angle) * radius * 1.25,
      box.y + box.height * (0.5 + Math.sin(t * Math.PI * 1.3 + phase) * 0.2) + Math.sin(angle) * radius,
    ])
  }
  return points
}

export function looseEllipse(seed: number, cx: number, cy: number, rx: number, ry: number, turns = 1.25) {
  const random = seeded(seed)
  const start = -Math.PI * 0.8 + random() * 0.4
  const points: Point[] = []
  const count = 260
  for (let index = 0; index <= count; index++) {
    const t = index / count
    const angle = start + t * Math.PI * 2 * turns
    const wobble = 1 + Math.sin(t * 9 + random()) * 0.025 + t * 0.06
    points.push([cx + Math.cos(angle) * rx * wobble, cy + Math.sin(angle) * ry * wobble - t * ry * 0.12])
  }
  return points
}

export function swash(seed: number, x: number, y: number, width: number) {
  const random = seeded(seed)
  const points: Point[] = []
  const count = 320
  const loopAt = 0.72 + random() * 0.1
  for (let index = 0; index <= count; index++) {
    const t = index / count
    const loop = Math.exp(-((t - loopAt) ** 2) / 0.004)
    const angle = (t - loopAt) * 60
    points.push([x + width * t + Math.cos(angle) * 26 * loop, y + Math.sin(t * Math.PI * 2.2) * 8 + Math.sin(angle) * 26 * loop - t * 10])
  }
  return points
}

function outlinePath(points: number[][]) {
  if (!points.length) return ''
  const segments = points.map(([x0, y0], index) => {
    const [x1, y1] = points[(index + 1) % points.length]
    return `${x0.toFixed(1)},${y0.toFixed(1)} ${((x0 + x1) / 2).toFixed(1)},${((y0 + y1) / 2).toFixed(1)}`
  })
  return `M${segments[0].split(' ')[0]} Q${segments.join(' ')} Z`
}

function polyline(points: Point[]) {
  return `M${points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L')}`
}

function create<K extends keyof SVGElementTagNameMap>(name: K, attributes: Record<string, string | number>) {
  const node = document.createElementNS(SVG, name)
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, String(value)))
  return node
}

export type InkStroke = { group: SVGGElement; setDraw: (start: number, end: number) => void }

let maskCounter = 0

export function inkStroke(svg: SVGSVGElement, points: Point[], options: { size: number; color: string; thinning?: number }): InkStroke {
  const width = svg.viewBox.baseVal.width || innerWidth
  const height = svg.viewBox.baseVal.height || innerHeight
  const id = `ink-${maskCounter++}`
  const outline = getStroke(
    points.map(([x, y]) => [x, y, 0.5]),
    {
      size: options.size,
      thinning: options.thinning ?? 0.7,
      smoothing: 0.62,
      streamline: 0.4,
      simulatePressure: true,
      start: { taper: options.size * 10, cap: true },
      end: { taper: options.size * 16, cap: true },
    },
  )
  const group = create('g', {})
  const mask = create('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width, height })
  const reveal = create('path', {
    d: polyline(points),
    fill: 'none',
    stroke: '#fff',
    'stroke-width': options.size * 5,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    pathLength: 1,
  })
  reveal.style.strokeDasharray = '0 0 0 1'
  mask.append(reveal)
  const ink = create('path', { d: outlinePath(outline), fill: options.color, mask: `url(#${id})` })
  group.append(mask, ink)
  svg.append(group)
  const setDraw = (start: number, end: number) => {
    const from = Math.max(0, Math.min(1, start))
    const to = Math.max(from, Math.min(1, end))
    reveal.style.strokeDasharray = `0 ${from} ${to - from} 2`
    group.style.display = to - from < 0.0005 ? 'none' : ''
  }
  setDraw(0, 0)
  return { group, setDraw }
}
