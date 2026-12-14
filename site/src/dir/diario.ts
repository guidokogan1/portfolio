import { gsap } from 'gsap'
import type { Direction } from './main'

function drawHalftone(canvas: HTMLCanvasElement, time: number) {
  const ratio = Math.min(devicePixelRatio, 2)
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  if (canvas.width !== width * ratio) {
    canvas.width = width * ratio
    canvas.height = height * ratio
  }
  const context = canvas.getContext('2d')!
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  context.fillStyle = '#f1eee6'
  context.fillRect(0, 0, width, height)
  const step = 7
  const centerX = width * 0.56
  const centerY = height * 0.44
  for (let y = 0; y < height; y += step) {
    for (let x = (y / step) % 2 ? step / 2 : 0; x < width; x += step) {
      const dx = (x - centerX) / width
      const dy = (y - centerY) / height
      const ring = Math.sin(Math.hypot(dx * 1.1, dy) * 22 - time * 0.8)
      const body = Math.max(0, 1 - Math.hypot(dx * 1.6, dy * 1.2) * 2.1)
      const tone = Math.min(1, body * 0.9 + (ring * 0.5 + 0.5) * body * 0.5 + Math.max(0, dy) * 0.35)
      const radius = (step / 2) * tone
      if (radius < 0.35) continue
      context.fillStyle = tone > 0.62 ? '#111' : '#2f6fae'
      context.beginPath()
      context.arc(x, y, radius, 0, Math.PI * 2)
      context.fill()
    }
  }
}

export function mountDiario(frame: HTMLElement) {
  frame.innerHTML = `
    <div class="paper">
      <header class="masthead">
        <p class="side">Vol. IV · No. 12<br/>Design engineering edition</p>
        <h1>The Kogan</h1>
        <p class="side right">Buenos Aires — New York<br/>Working with US teams</p>
      </header>
      <div class="dateline"><span>Sunday, December 13, 2026</span><span>Work · About · Contact</span><span>Everything here shipped</span></div>
      <div class="columns">
        <article>
          <p class="kicker">Lead story · Product</p>
          <h2 class="headline">Designer ships a product with a crew of agents, and writes the system that keeps it honest</h2>
          <div class="body"><p>Guido Kogan designs the way an editor runs a newsroom. He sets the direction, the agents draft, the critics push back, and nothing reaches production until it reads right. The result is a B2B product that moved from sketches to a shipped command bar, a live design system and a lab for every feature, in one year and in public view of the team.</p></div>
        </article>
        <figure>
          <canvas class="halftone"></canvas>
          <p class="figcaption">Fig. 1 — The system, photographed in dots.</p>
        </figure>
        <aside>
          <p class="kicker">In this edition</p>
          <ol class="index">
            <li><span>01</span><div>Navigation and ⌘K<small>One command bar for a whole product</small></div></li>
            <li><span>02</span><div>Labs as living specs<small>Prototypes that replaced the PRD</small></div></li>
            <li><span>03</span><div>A crew of design agents<small>Critics, builders and reviewers</small></div></li>
            <li><span>04</span><div>The design system<small>Tokens, components, releases</small></div></li>
          </ol>
        </aside>
      </div>
    </div>`
  const canvas = frame.querySelector<HTMLCanvasElement>('.halftone')!
  const tick = (now: number) => {
    drawHalftone(canvas, now / 1000)
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  gsap.from(frame.querySelector('.masthead h1'), { yPercent: 40, opacity: 0, duration: 1.2, ease: 'power3.out' })
  gsap.from(frame.querySelectorAll('.columns > *'), { y: 24, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.12, delay: 0.3 })
}

export const diario: Direction = {
  id: 'diario',
  name: 'Diario',
  idea: 'The portfolio as a broadsheet. Every case is a story, the index is the nav, images are rebuilt in halftone dots. Editorial, witty, human.',
  references: 'Niccolò Miranda · The Shift · Lama Lama',
  mount: mountDiario,
}
