import type { Direction } from './main'

const CELL = 9

type Agent = { fromX: number; fromY: number; toX: number; toY: number; delay: number; accent: boolean }

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

function sampleCells(columns: number, rows: number, draw: (context: CanvasRenderingContext2D, width: number, height: number) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = columns
  canvas.height = rows
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff'
  context.strokeStyle = '#fff'
  draw(context, columns, rows)
  const pixels = context.getImageData(0, 0, columns, rows).data
  const cells: [number, number][] = []
  for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) if (pixels[(y * columns + x) * 4 + 3] > 120) cells.push([x, y])
  return cells
}

const formations: ((context: CanvasRenderingContext2D, width: number, height: number) => void)[] = [
  (context, width, height) => {
    const size = Math.floor(height * 0.3)
    context.font = `500 ${size}px "Space Grotesk Variable"`
    context.textBaseline = 'alphabetic'
    context.fillText('Guido', width * 0.06, height * 0.5)
    context.fillText('Kogan', width * 0.06, height * 0.5 + size * 0.92)
  },
  (context, width, height) => {
    context.lineWidth = Math.max(2, height * 0.045)
    for (let ring = 0; ring < 3; ring++) {
      context.beginPath()
      context.arc(width * 0.62, height * 0.52, height * (0.12 + ring * 0.1), 0, Math.PI * 2)
      context.stroke()
    }
  },
  (context, width, height) => {
    const size = Math.floor(height * 0.5)
    context.font = `500 ${size}px "JetBrains Mono"`
    context.textBaseline = 'middle'
    context.textAlign = 'center'
    context.fillText('⌘K', width * 0.6, height * 0.55)
  },
  (context, width, height) => {
    const bars = 14
    for (let index = 0; index < bars; index++) {
      const value = 0.2 + 0.7 * Math.abs(Math.sin(index * 0.7 + 1))
      context.fillRect(width * (0.22 + index * 0.05), height * (0.82 - value * 0.6), width * 0.026, height * value * 0.6)
    }
  },
]

export function mountPuntos(frame: HTMLElement) {
  frame.insertAdjacentHTML(
    'beforeend',
    `<canvas></canvas>
     <header class="bar"><span>Guido_Kogan</span><nav><span>Work</span><span>About</span><span>Contact</span></nav></header>
     <p class="tagline">A crew of agents. One direction.</p>
     <div class="hud"><span>Design engineer · Buenos Aires</span><span>Agents <b class="count">0000</b> · Formation <b class="formation">01</b></span></div>`,
  )
  const canvas = frame.querySelector('canvas')!
  const context = canvas.getContext('2d')!
  const counter = frame.querySelector('.count')!
  const formationLabel = frame.querySelector('.formation')!
  const random = seeded(5)
  let columns = 0
  let rows = 0
  let agents: Agent[] = []
  let formation = 0
  let cycleStart = performance.now()
  const pointer = { x: -999, y: -999 }

  const resize = () => {
    const ratio = Math.min(devicePixelRatio, 2)
    canvas.width = frame.clientWidth * ratio
    canvas.height = frame.clientHeight * ratio
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    columns = Math.floor(frame.clientWidth / CELL)
    rows = Math.floor(frame.clientHeight / CELL)
  }

  const assign = () => {
    const targets = sampleCells(columns, rows, formations[formation])
    const previous = agents
    agents = targets.map(([x, y], index) => {
      const source = previous[index] ?? { toX: Math.floor(random() * columns), toY: Math.floor(random() * rows) }
      return {
        fromX: source.toX,
        fromY: source.toY,
        toX: x,
        toY: y,
        delay: (x / columns) * 0.6 + random() * 0.25,
        accent: random() < 0.14,
      }
    })
    counter.textContent = String(agents.length).padStart(4, '0')
    formationLabel.textContent = String(formation + 1).padStart(2, '0')
    cycleStart = performance.now()
  }

  const stepped = (value: number, steps: number) => Math.floor(value * steps) / steps

  const render = (now: number) => {
    const width = frame.clientWidth
    const height = frame.clientHeight
    const elapsed = (now - cycleStart) / 1000
    context.fillStyle = '#07090c'
    context.fillRect(0, 0, width, height)
    context.fillStyle = '#161d26'
    for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) context.fillRect(x * CELL + 4, y * CELL + 4, 1, 1)

    agents.forEach((agent) => {
      const progress = Math.min(1, Math.max(0, (elapsed - agent.delay) / 1.4))
      const horizontal = stepped(Math.min(1, progress * 2), 12)
      const vertical = stepped(Math.max(0, progress * 2 - 1), 12)
      const x = Math.round(agent.fromX + (agent.toX - agent.fromX) * horizontal)
      const y = Math.round(agent.fromY + (agent.toY - agent.fromY) * vertical)
      const px = x * CELL + 4
      const py = y * CELL + 4
      const near = Math.hypot(px - pointer.x, py - pointer.y) < 70
      const arrived = progress >= 1
      context.fillStyle = agent.accent || near ? '#7db8ec' : arrived ? '#e8edf3' : '#68727f'
      const size = arrived ? 5 : 3
      context.fillRect(px - size / 2, py - size / 2, size, size)
    })

    if (elapsed > 5.2) {
      formation = (formation + 1) % formations.length
      assign()
    }
    requestAnimationFrame(render)
  }

  frame.addEventListener('pointermove', (event) => {
    const bounds = frame.getBoundingClientRect()
    pointer.x = event.clientX - bounds.left
    pointer.y = event.clientY - bounds.top
  })
  addEventListener('resize', () => {
    resize()
    assign()
  })
  resize()
  assign()
  requestAnimationFrame(render)
}

export const puntos: Direction = {
  id: 'puntos',
  name: 'Puntos',
  idea: 'Thousands of agents on a grid. They move in right angles, cell by cell, and assemble the name, a target, a command, a chart. Directed chaos.',
  references: 'Lama Lama · Phantom · Locomotive',
  mount: mountPuntos,
}
