import { gsap } from 'gsap'
import type { Direction } from './main'

const SVG = 'http://www.w3.org/2000/svg'
const PALETTE = { sky: '#eef2f6', celeste: '#4f97de', ink: '#0a0e13', white: '#ffffff', depth: '#0f2236' }

type Shape = 'quarter' | 'half' | 'circle' | 'square' | 'bar' | 'none'

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

function pick<T>(random: () => number, weighted: [T, number][]) {
  const total = weighted.reduce((sum, [, weight]) => sum + weight, 0)
  let roll = random() * total
  for (const [value, weight] of weighted) {
    roll -= weight
    if (roll <= 0) return value
  }
  return weighted[0][0]
}

function shapePath(shape: Shape, size: number) {
  const half = size / 2
  switch (shape) {
    case 'quarter':
      return `M0 0 L${size} 0 A${size} ${size} 0 0 1 0 ${size} Z`
    case 'half':
      return `M0 0 L${size} 0 A${half} ${half} 0 0 1 0 0 Z`
    case 'circle':
      return `M${half} 0 A${half} ${half} 0 1 1 ${half - 0.01} 0 Z`
    case 'square':
      return `M${size * 0.25} ${size * 0.25} h${half} v${half} h-${half} Z`
    case 'bar':
      return `M0 0 h${size} v${half} h-${size} Z`
    default:
      return ''
  }
}

export function mountModulo(frame: HTMLElement) {
  frame.insertAdjacentHTML(
    'beforeend',
    `<header class="bar"><span>Guido Kogan / Design engineer</span><nav><span>Work</span><span>About</span><span>Contact</span></nav></header>`,
  )
  const svg = document.createElementNS(SVG, 'svg')
  frame.prepend(svg)
  const slot = document.createElement('div')
  slot.className = 'slot'
  slot.innerHTML = `<h1 class="name">Guido<br/>Kogan</h1><p class="lede">I design products as systems: components, rules and tokens that ship. Then I direct the agents that help build them.</p>`
  frame.append(slot)

  const random = seeded(23)
  const width = frame.clientWidth
  const height = frame.clientHeight
  const margin = 40
  const columns = 12
  const cell = (width - margin * 2) / columns
  const rows = Math.max(4, Math.floor((height - 150) / cell))
  const top = Math.max(84, (height - rows * cell) / 2 + 10)
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`)

  const slotColumns = 7
  const slotRows = Math.min(3, rows - 1)
  const slotRowStart = rows - slotRows
  Object.assign(slot.style, { left: `${margin + 4}px`, top: `${top + slotRowStart * cell + 14}px`, width: `${slotColumns * cell}px` })

  const cells: SVGGElement[] = []
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const inSlot = column < slotColumns && row >= slotRowStart
      const group = document.createElementNS(SVG, 'g')
      group.setAttribute('transform', `translate(${margin + column * cell} ${top + row * cell})`)
      const inner = document.createElementNS(SVG, 'g')
      const background = document.createElementNS(SVG, 'rect')
      background.setAttribute('width', String(cell + 0.5))
      background.setAttribute('height', String(cell + 0.5))
      const shape = document.createElementNS(SVG, 'path')
      inner.append(background, shape)
      group.append(inner)
      svg.append(group)
      if (inSlot) {
        background.setAttribute('fill', PALETTE.sky)
        continue
      }
      const paint = () => {
        const back = pick(random, [
          [PALETTE.sky, 4],
          [PALETTE.white, 3],
          [PALETTE.celeste, 2],
          [PALETTE.ink, 1],
        ])
        const front = pick(
          random,
          (
            [
              [PALETTE.celeste, 4],
              [PALETTE.ink, 2.5],
              [PALETTE.white, 2],
              [PALETTE.depth, 0.6],
            ] as [string, number][]
          ).filter(([color]) => color !== back),
        )
        const kind = pick<Shape>(random, [
          ['quarter', 5],
          ['half', 3],
          ['circle', 2.5],
          ['bar', 1.5],
          ['square', 1],
          ['none', 1.5],
        ])
        background.setAttribute('fill', back)
        shape.setAttribute('fill', front)
        shape.setAttribute('d', shapePath(kind, cell + 0.5))
      }
      paint()
      gsap.set(inner, { rotation: Math.floor(random() * 4) * 90, transformOrigin: `${cell / 2}px ${cell / 2}px` })
      ;(inner as unknown as { paint: () => void }).paint = paint
      inner.addEventListener('pointerenter', () => gsap.to(inner, { rotation: '+=90', duration: 0.7, ease: 'back.out(2.2)' }))
      cells.push(inner)
    }
  }

  gsap.from(cells, {
    scale: 0,
    transformOrigin: `${cell / 2}px ${cell / 2}px`,
    duration: 0.7,
    ease: 'back.out(1.8)',
    stagger: { each: 0.012, grid: [rows, columns], from: 'start' },
  })
  gsap.from(slot.children, { y: 40, opacity: 0, duration: 0.9, ease: 'back.out(1.4)', stagger: 0.08, delay: 0.5 })

  const pulse = () => {
    const chosen = cells.filter(() => random() < 0.32)
    gsap.to(chosen, {
      rotation: '+=90',
      duration: 0.7,
      ease: 'back.out(2)',
      stagger: { each: 0.03, from: 'random' },
      onStart() {
        chosen.filter(() => random() < 0.3).forEach((target) => (target as unknown as { paint: () => void }).paint())
      },
    })
  }
  setInterval(pulse, 2600)
}

export const modulo: Direction = {
  id: 'modulo',
  name: 'Módulo',
  idea: 'Five flat shapes and one grid. Rules compose everything, so the same system makes the hero, a post or a deck by itself. Order you can see.',
  references: 'Swiss posters · Locomotive · Niccolò',
  mount: mountModulo,
}
