import { getStroke } from 'perfect-freehand'
import { gsap } from 'gsap'
import type { Direction } from './main'

const SVG = 'http://www.w3.org/2000/svg'

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

function cursiveGesture(seed: number, width: number, height: number) {
  const random = seeded(seed)
  const loops = 5 + Math.floor(random() * 3)
  const phase = random() * Math.PI * 2
  const drift = 0.6 + random() * 0.6
  const radii = Array.from({ length: loops + 2 }, () => 0.55 + random() * 0.6)
  const points: [number, number, number][] = []
  const count = 900
  for (let index = 0; index <= count; index++) {
    const t = index / count
    const loopPosition = t * loops
    const loopIndex = Math.floor(loopPosition)
    const blend = loopPosition - loopIndex
    const radius = height * 0.085 * (radii[loopIndex] * (1 - blend) + radii[loopIndex + 1] * blend)
    const angle = t * loops * Math.PI * 2 + phase
    const x = width * (-0.04 + t * 1.08) + Math.cos(angle) * radius * 1.25
    const y = height * (0.36 + Math.sin(t * Math.PI * drift + phase) * 0.09) + Math.sin(angle) * radius
    points.push([x, y, 0.5])
  }
  return points
}

function outlinePath(points: number[][]) {
  if (!points.length) return ''
  const commands = points.reduce<string[]>((path, [x0, y0], index, all) => {
    const [x1, y1] = all[(index + 1) % all.length]
    path.push(`${x0.toFixed(1)},${y0.toFixed(1)} ${((x0 + x1) / 2).toFixed(1)},${((y0 + y1) / 2).toFixed(1)}`)
    return path
  }, [])
  return `M${commands[0].split(' ')[0]} Q${commands.join(' ')} Z`
}

function centerline(points: [number, number, number][]) {
  return `M${points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L')}`
}

function element<K extends keyof SVGElementTagNameMap>(name: K, attributes: Record<string, string | number>) {
  const node = document.createElementNS(SVG, name)
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, String(value)))
  return node
}

export function mountTinta(frame: HTMLElement) {
  frame.insertAdjacentHTML(
    'beforeend',
    `<header class="bar"><span>Guido Kogan</span><nav><span>Work</span><span>About</span><span>Contact</span></nav></header>
     <h1 class="name">Guido <em>Kogan</em></h1>
     <p class="lede">Design engineer. I take an idea from the first stroke to the shipped product, and direct the agents that help me build it.</p>
     <p class="note">Buenos Aires<br/>Working with US teams</p>`,
  )
  const svg = element('svg', {})
  frame.append(svg)
  let generation = 0

  const write = () => {
    const width = frame.clientWidth
    const height = frame.clientHeight
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
    svg.replaceChildren()
    const seed = 17 + generation * 31
    generation++

    const sketchPoints = cursiveGesture(seed + 5, width, height).map(([x, y]) => [x + 10, y + 16, 0.5] as [number, number, number])
    const sketch = element('path', { d: centerline(sketchPoints), fill: 'none', stroke: '#5d9bd5', 'stroke-width': 1.2, 'stroke-linecap': 'round', pathLength: 1 })
    sketch.style.strokeDasharray = '1 1'
    sketch.style.strokeDashoffset = '1'

    const inkPoints = cursiveGesture(seed, width, height)
    const outline = getStroke(inkPoints, {
      size: Math.max(9, height * 0.017),
      thinning: 0.72,
      smoothing: 0.62,
      streamline: 0.45,
      simulatePressure: true,
      start: { taper: 140, cap: true },
      end: { taper: 220, cap: true },
    })
    const maskId = `ink-mask-${generation}`
    const mask = element('mask', { id: maskId, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width, height })
    const reveal = element('path', {
      d: centerline(inkPoints),
      fill: 'none',
      stroke: '#fff',
      'stroke-width': Math.max(40, height * 0.06),
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      pathLength: 1,
    })
    reveal.style.strokeDasharray = '1 1'
    reveal.style.strokeDashoffset = '1'
    mask.append(reveal)
    const defs = element('defs', {})
    defs.append(mask)
    const ink = element('path', { d: outlinePath(outline), fill: '#0f141a', mask: `url(#${maskId})` })
    svg.append(defs, sketch, ink)

    gsap
      .timeline({ onComplete: write })
      .to(sketch, { strokeDashoffset: 0, duration: 2.6, ease: 'power2.inOut' })
      .to(reveal, { strokeDashoffset: 0, duration: 3.6, ease: 'power1.inOut' }, 0.5)
      .to({}, { duration: 2.4 })
      .to(reveal, { strokeDashoffset: -1, duration: 2.2, ease: 'power2.in' })
      .to(sketch, { strokeDashoffset: -1, duration: 1.8, ease: 'power2.in' }, '<0.2')
  }

  gsap.from(frame.querySelector('.name'), { yPercent: 18, opacity: 0, duration: 1.4, ease: 'power3.out' })
  write()
}

export const tinta: Direction = {
  id: 'tinta',
  name: 'Tinta',
  idea: 'One ink line writes itself over the page and lifts off. Paper, serif, calm. The line is the designer: it starts everything.',
  references: 'Gehry · The Shift · Tracing Art',
  mount: mountTinta,
}
