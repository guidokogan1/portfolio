import '@fontsource-variable/inter-tight'
import '@fontsource/instrument-serif'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource/jetbrains-mono/400.css'
import './universe.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import { cursive, inkStroke, looseEllipse, seeded, swash, type InkStroke, type Point } from './ink'

gsap.registerPlugin(ScrollTrigger, SplitText)

const INK = '#0f141a'
const CELESTE = '#5d9bd5'
const COUNT = 1800
const CELL = 9

type Formation = { x: Float32Array; y: Float32Array; alpha: Float32Array; accent: Uint8Array }

const canvas = document.querySelector<HTMLCanvasElement>('.dots')!
const context = canvas.getContext('2d')!
const svg = document.querySelector<SVGSVGElement>('.ink')!
const chapters = [...document.querySelectorAll<HTMLElement>('[data-chapter]')]
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const random = seeded(9)
const seeds = Float32Array.from({ length: COUNT }, () => random())

let width = innerWidth
let height = innerHeight
let formations: Formation[] = []
let strokes: { hero: InkStroke; sketch: InkStroke; correction: InkStroke; tick: InkStroke; signature: InkStroke }
let sketchPoints: Point[] = []
let signaturePoints: Point[] = []
const pointer = { x: -999, y: -999 }

function emptyFormation(): Formation {
  return { x: new Float32Array(COUNT), y: new Float32Array(COUNT), alpha: new Float32Array(COUNT), accent: new Uint8Array(COUNT) }
}

function snap(value: number) {
  return Math.round(value / CELL) * CELL
}

function region() {
  const narrow = width < 760
  return narrow
    ? { x: width * 0.06, y: height * 0.12, width: width * 0.88, height: height * 0.42 }
    : { x: width * 0.43, y: height * 0.16, width: width * 0.52, height: height * 0.68 }
}

function alongPath(points: Point[], alpha: number, spread: number) {
  const formation = emptyFormation()
  for (let index = 0; index < COUNT; index++) {
    const point = points[Math.floor(seeds[index] * (points.length - 1))]
    const angle = seeds[(index * 7) % COUNT] * Math.PI * 2
    const distance = Math.sqrt(seeds[(index * 13) % COUNT]) * spread
    formation.x[index] = point[0] + Math.cos(angle) * distance
    formation.y[index] = point[1] + Math.sin(angle) * distance
    formation.alpha[index] = alpha
    formation.accent[index] = seeds[(index * 3) % COUNT] > 0.86 ? 1 : 0
  }
  return formation
}

function gridBlock() {
  const formation = emptyFormation()
  const box = region()
  const columns = Math.floor((box.width * 0.86) / CELL)
  const rows = Math.ceil(COUNT / columns)
  const left = snap(box.x + (box.width - columns * CELL) / 2)
  const top = snap(box.y + (box.height - rows * CELL) / 2)
  for (let index = 0; index < COUNT; index++) {
    formation.x[index] = left + (index % columns) * CELL
    formation.y[index] = top + Math.floor(index / columns) * CELL
    formation.alpha[index] = 0.9
    formation.accent[index] = seeds[index] > 0.9 ? 1 : 0
  }
  return formation
}

function sampled(draw: (paint: CanvasRenderingContext2D, box: ReturnType<typeof region>) => void, accentDraw?: (paint: CanvasRenderingContext2D, box: ReturnType<typeof region>) => void) {
  const box = region()
  const columns = Math.floor(width / CELL)
  const rows = Math.floor(height / CELL)
  const surface = document.createElement('canvas')
  surface.width = columns
  surface.height = rows
  const paint = surface.getContext('2d')!
  paint.scale(1 / CELL, 1 / CELL)
  paint.fillStyle = '#000'
  paint.strokeStyle = '#000'
  draw(paint, box)
  const cells: Point[] = []
  const pixels = paint.getImageData(0, 0, columns, rows).data
  for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) if (pixels[(y * columns + x) * 4 + 3] > 100) cells.push([x * CELL, y * CELL])
  let accentPixels: Uint8ClampedArray | null = null
  if (accentDraw) {
    paint.setTransform(1, 0, 0, 1, 0, 0)
    paint.clearRect(0, 0, columns, rows)
    paint.scale(1 / CELL, 1 / CELL)
    accentDraw(paint, box)
    accentPixels = paint.getImageData(0, 0, columns, rows).data
  }
  const formation = emptyFormation()
  for (let index = 0; index < COUNT; index++) {
    if (index < cells.length) {
      const [x, y] = cells[index]
      formation.x[index] = x
      formation.y[index] = y
      formation.alpha[index] = 0.92
      formation.accent[index] = accentPixels && accentPixels[((y / CELL) * columns + x / CELL) * 4 + 3] > 100 ? 1 : 0
    } else {
      formation.x[index] = snap(box.x + seeds[index] * box.width)
      formation.y[index] = snap(box.y + seeds[(index * 5) % COUNT] * box.height)
      formation.alpha[index] = 0.1
    }
  }
  return formation
}

function interfaceFormation() {
  return sampled((paint, box) => {
    paint.lineWidth = CELL * 1.1
    paint.beginPath()
    paint.roundRect(box.x, box.y, box.width, box.height, 18)
    paint.stroke()
    paint.fillRect(box.x, box.y, box.width * 0.22, box.height)
    paint.fillRect(box.x, box.y, box.width, CELL * 3)
    ;[0.24, 0.36, 0.48, 0.6, 0.72].forEach((row, index) => {
      paint.fillRect(box.x + box.width * 0.29, box.y + box.height * row, box.width * (0.62 - index * 0.06), CELL * 1.2)
    })
    paint.fillRect(box.x + box.width * 0.74, box.y + box.height * 0.84, box.width * 0.2, CELL * 3.2)
  })
}

function productFormation() {
  const rows = [0.36, 0.5, 0.64, 0.78]
  return sampled(
    (paint, box) => {
      paint.lineWidth = CELL * 1.1
      paint.beginPath()
      paint.roundRect(box.x + box.width * 0.06, box.y + box.height * 0.08, box.width * 0.88, box.height * 0.16, 40)
      paint.stroke()
      paint.fillRect(box.x + box.width * 0.12, box.y + box.height * 0.145, box.width * 0.3, CELL * 1.2)
      rows.forEach((row, index) => {
        if (index === 0) {
          paint.beginPath()
          paint.roundRect(box.x + box.width * 0.06, box.y + box.height * (row - 0.055), box.width * 0.88, box.height * 0.11, 12)
          paint.fill()
          return
        }
        paint.fillRect(box.x + box.width * 0.12, box.y + box.height * row, box.width * (0.5 - index * 0.05), CELL * 1.2)
        paint.fillRect(box.x + box.width * 0.82, box.y + box.height * row, box.width * 0.06, CELL * 1.2)
      })
    },
    (paint, box) => {
      paint.beginPath()
      paint.roundRect(box.x + box.width * 0.06, box.y + box.height * (rows[0] - 0.055), box.width * 0.88, box.height * 0.11, 12)
      paint.fill()
    },
  )
}

function fieldFormation(alpha: number) {
  const formation = emptyFormation()
  for (let index = 0; index < COUNT; index++) {
    formation.x[index] = snap(seeds[(index * 11) % COUNT] * width)
    formation.y[index] = snap(seeds[(index * 17) % COUNT] * height)
    formation.alpha[index] = alpha * (0.4 + seeds[index] * 0.6)
    formation.accent[index] = seeds[index] > 0.92 ? 1 : 0
  }
  return formation
}

function build() {
  width = innerWidth
  height = innerHeight
  const ratio = Math.min(devicePixelRatio, 2)
  canvas.width = width * ratio
  canvas.height = height * ratio
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
  svg.replaceChildren()

  const box = region()
  const ink = Math.max(8, Math.min(width, height) * 0.014)
  sketchPoints = cursive(31, { x: box.x - box.width * 0.04, y: box.y + box.height * 0.18, width: box.width * 1.02, height: box.height * 0.6 }, 5)
  signaturePoints = swash(5, width * 0.06, height * 0.78, width * 0.6)
  strokes = {
    hero: inkStroke(svg, cursive(17, { x: -width * 0.04, y: height * 0.08, width: width * 1.08, height: height * 0.42 }, 6), { size: ink, color: INK }),
    sketch: inkStroke(svg, sketchPoints, { size: ink * 0.9, color: INK }),
    correction: inkStroke(svg, looseEllipse(3, box.x + box.width * 0.6, box.y + box.height * 0.48, box.width * 0.36, box.height * 0.26), { size: ink * 0.7, color: CELESTE, thinning: 0.5 }),
    tick: inkStroke(
      svg,
      [
        [box.x + box.width * 0.98, box.y + box.height * 0.2],
        [box.x + box.width * 1.01, box.y + box.height * 0.26],
        [box.x + box.width * 1.06, box.y + box.height * 0.12],
      ],
      { size: ink * 0.7, color: CELESTE, thinning: 0.4 },
    ),
    signature: inkStroke(svg, signaturePoints, { size: ink * 0.8, color: CELESTE }),
  }

  formations = [
    alongPath(sketchPoints, 0, 2),
    alongPath(sketchPoints, 0, 2),
    alongPath(sketchPoints, 1, 7),
    gridBlock(),
    interfaceFormation(),
    productFormation(),
    fieldFormation(0.22),
    alongPath(signaturePoints, 0.7, 10),
  ]
}

function storyPosition() {
  const anchor = scrollY + height * 0.7
  let position = 0
  chapters.forEach((chapter, index) => {
    const top = chapter.offsetTop
    const span = chapter.offsetHeight
    if (anchor >= top) position = index + Math.min(1, (anchor - top) / span)
  })
  return position
}

function smoothstep(value: number) {
  const clamped = Math.min(1, Math.max(0, value))
  return clamped * clamped * (3 - 2 * clamped)
}

function inkForStory(story: number, heroWrite: number) {
  const heroLift = smoothstep((story - 0.4) / 0.5)
  strokes.hero.setDraw(heroLift, heroWrite)
  const sketchIn = smoothstep((story - 1.0) / 0.45)
  const sketchOut = smoothstep((story - 1.55) / 0.45)
  strokes.sketch.setDraw(sketchOut, sketchIn)
  const correctionIn = smoothstep((story - 3.72) / 0.3)
  const correctionOut = smoothstep((story - 4.35) / 0.35)
  strokes.correction.setDraw(correctionOut, correctionIn)
  strokes.tick.setDraw(correctionOut, smoothstep((story - 4.0) / 0.12))
  strokes.signature.setDraw(0, smoothstep((story - 6.1) / 0.4))
}

const formationForChapter = [0, 1, 2, 3, 4, 5, 6, 7]

function render(story: number) {
  context.clearRect(0, 0, width, height)
  const chapter = Math.min(formationForChapter.length - 2, Math.floor(story))
  const local = story - chapter
  const from = formations[formationForChapter[chapter]]
  const to = formations[formationForChapter[chapter + 1]]
  const [windowStart, windowLength] = chapter === 1 ? [0.5, 0.45] : [0.42, 0.5]
  const transition = Math.min(1, Math.max(0, (local - windowStart) / windowLength))
  const size = 3.2
  for (let index = 0; index < COUNT; index++) {
    const delay = ((to.x[index] - (width < 760 ? 0 : width * 0.4)) / width) * 0.5 + seeds[index] * 0.06
    const progress = smoothstep((transition - delay) / 0.65)
    const horizontal = smoothstep(progress * 2)
    const vertical = smoothstep(progress * 2 - 1)
    let x = from.x[index] + (to.x[index] - from.x[index]) * horizontal
    let y = from.y[index] + (to.y[index] - from.y[index]) * vertical
    const alpha = from.alpha[index] + (to.alpha[index] - from.alpha[index]) * progress
    if (alpha < 0.02) continue
    const dx = x - pointer.x
    const dy = y - pointer.y
    const distance = Math.hypot(dx, dy)
    const near = distance < 90
    if (near && !reducedMotion) {
      const push = (1 - distance / 90) * 14
      x += (dx / (distance || 1)) * push
      y += (dy / (distance || 1)) * push
    }
    const accent = (progress < 0.5 ? from.accent[index] : to.accent[index]) || near
    context.globalAlpha = Math.min(1, alpha + (near ? 0.4 : 0))
    context.fillStyle = accent ? CELESTE : INK
    context.fillRect(x - size / 2, y - size / 2, size, size)
  }
  context.globalAlpha = 1
}

build()

const lenis = new Lenis({ lerp: 0.085, smoothWheel: true })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)

const heroWrite = { value: 0 }
gsap.to(heroWrite, { value: 1, duration: reducedMotion ? 0 : 3.4, ease: 'power1.inOut', delay: 0.5 })

await document.fonts.ready

const heroName = new SplitText('.name', { type: 'chars', mask: 'chars' })
gsap.from(heroName.chars, { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.035, delay: 0.1 })
gsap.from(['.lede', '.meta', '.bar'], { opacity: 0, y: 14, duration: 1.1, ease: 'power3.out', stagger: 0.1, delay: 0.6 })

document.querySelectorAll<HTMLElement>('.copy h2, .work-title, .contact h2').forEach((heading) => {
  const split = new SplitText(heading, { type: 'lines', mask: 'lines', linesClass: 'split-line' })
  gsap.from(split.lines, {
    yPercent: 105,
    duration: 1.2,
    ease: 'expo.out',
    stagger: 0.08,
    scrollTrigger: { trigger: heading, start: 'top 80%' },
  })
})

document.querySelectorAll<HTMLElement>('.chapter:not(.hero)').forEach((chapter) => {
  gsap.to(chapter.querySelector('.copy'), {
    opacity: 0,
    y: -30,
    ease: 'none',
    scrollTrigger: { trigger: chapter, start: 'bottom 92%', end: 'bottom 68%', scrub: true },
  })
})

gsap.to('.hero', {
  opacity: 0,
  y: -40,
  ease: 'none',
  scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 40%', scrub: true },
})

document.querySelectorAll<HTMLElement>('.copy p, .copy .step, .cases li, .contact p').forEach((block) => {
  gsap.from(block, { opacity: 0, y: 20, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: block, start: 'top 85%' } })
})

addEventListener('pointermove', (event) => {
  pointer.x = event.clientX
  pointer.y = event.clientY
})

addEventListener('resize', () => {
  build()
  ScrollTrigger.refresh()
})

const forced = new URLSearchParams(location.search).get('story')

gsap.ticker.add(() => {
  const story = forced ? Number(forced) : storyPosition()
  inkForStory(story, forced ? 1 : heroWrite.value)
  render(story)
})
