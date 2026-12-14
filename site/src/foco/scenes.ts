import { MONO, SANS, SERIF, darkTone, drawScreen, label, lightTone, roundRect, type ScreenKind } from './screens'

export type Point = { x: number; y: number }
export type Input = { lensX: number; lensY: number; lensRadius: number; lensSpeed: number; blurScale: number }

export type Scene = {
  id: 'profundidad' | 'carrete' | 'piezas'
  paper: string
  lensPaper: string
  magnify: number
  dark: boolean
  nameColor: string
  nameCenter(width: number, height: number): number
  drawName(context: CanvasRenderingContext2D, width: number, height: number, color: string): void
  update(time: number, input: Input, width: number, height: number): void
  draw(context: CanvasRenderingContext2D, finished: boolean, time: number, width: number, height: number, input: Input): void
  wander(time: number, width: number, height: number): Point
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

function withBlur(context: CanvasRenderingContext2D, finished: boolean, amount: number, input: Input, paint: () => void) {
  const radius = finished ? 0 : amount * input.blurScale
  context.filter = radius > 0.35 ? `blur(${radius.toFixed(2)}px)` : 'none'
  paint()
  context.filter = 'none'
}

function setTracking(context: CanvasRenderingContext2D, value: number) {
  ;(context as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${value}px`
}

const covers = ['#5b9ee0', '#13243a', '#d9d3f5', '#cdeadc', '#efe2cf', '#1e3d63', '#bcd8f3']
const projects = [
  { title: 'Agent console', tag: 'Product design · 2026', kind: 'agents' as ScreenKind, color: '#5b9ee0' },
  { title: 'Account search', tag: 'Search · 2026', kind: 'accounts' as ScreenKind, color: '#efe2cf' },
  { title: 'Release flow', tag: 'Design to production · 2026', kind: 'release' as ScreenKind, color: '#13243a' },
  { title: 'Lab system', tag: 'Prototyping · 2025', kind: 'agents' as ScreenKind, color: '#d9d3f5' },
  { title: 'Signals', tag: 'Data product · 2025', kind: 'accounts' as ScreenKind, color: '#cdeadc' },
  { title: 'Design system', tag: 'Tokens and components · 2025', kind: 'release' as ScreenKind, color: '#1e3d63' },
]

function isDark(color: string) {
  return color === '#13243a' || color === '#1e3d63'
}

function drawCover(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, color: string, kind: ScreenKind, finished: boolean, time: number, radius: number) {
  context.save()
  roundRect(context, x, y, width, height, radius)
  context.fillStyle = color
  context.fill()
  context.clip()
  const inset = { x: x + width * 0.14, y: y + height * 0.16, width: width * 0.98, height: width * 0.98 * 0.64 }
  drawScreen(context, inset, time, finished, kind, isDark(color) ? darkTone : lightTone)
  context.restore()
}

type Floater = { bx: number; by: number; offset: number; size: number; color: string; kind: ScreenKind; label: string }

function createFloaters() {
  const random = seeded(23)
  const floaters: Floater[] = []
  while (floaters.length < 15) {
    const bx = random() * 2 - 1
    const by = random() * 2 - 1
    if (Math.abs(bx) < 0.32 && Math.abs(by) < 0.42) continue
    const project = projects[floaters.length % projects.length]
    floaters.push({ bx, by, offset: floaters.length / 15 + random() * 0.04, size: 0.16 + random() * 0.08, color: covers[floaters.length % covers.length], kind: project.kind, label: project.title })
  }
  return floaters
}

const floaters = createFloaters()

function floaterFrame(floater: Floater, time: number, width: number, height: number, input: Input) {
  const depth = (((floater.offset - time * 0.028) % 1) + 1) % 1
  const perspective = 0.35 + (1 - depth) * 1.05
  const parallaxX = (input.lensX - width / 2) * -0.025 * perspective
  const parallaxY = (input.lensY - height / 2) * -0.025 * perspective
  const size = floater.size * Math.min(width, height * 1.5) * perspective
  const x = width / 2 + floater.bx * width * 0.36 * perspective - size / 2 + parallaxX
  const y = height / 2 + floater.by * height * 0.34 * perspective - size * 0.4 + parallaxY
  const centerX = x + size / 2
  const centerY = y + size * 0.39
  const overName = smoothstep(width * 0.34, width * 0.2, Math.abs(centerX - width / 2)) * smoothstep(height * 0.2, height * 0.08, Math.abs(centerY - height * 0.47))
  const alpha = smoothstep(1, 0.82, depth) * smoothstep(0, 0.1, depth) * (1 - overName * 0.8)
  const blur = Math.abs(depth - 0.42) * 16
  return { depth, size, x, y, alpha, blur }
}

export const profundidad: Scene = {
  id: 'profundidad',
  paper: '#eef2f6',
  lensPaper: '#eef2f6',
  magnify: 0.66,
  dark: false,
  nameColor: '#0c1117',
  nameCenter: (_width, height) => height * 0.47,
  drawName(context, width, height, color) {
    const size = clamp(width * 0.105, 64, 176)
    context.font = `400 ${size}px ${SERIF}`
    context.fillStyle = color
    context.textAlign = 'center'
    context.fillText('Guido Kogan', width / 2, height * 0.47 + size * 0.3)
    context.textAlign = 'left'
  },
  update() {},
  draw(context, finished, time, width, height, input) {
    const frames = floaters.map((floater) => ({ floater, frame: floaterFrame(floater, time, width, height, input) })).sort((a, b) => b.frame.depth - a.frame.depth)
    frames.forEach(({ floater, frame }) => {
      if (frame.alpha <= 0.01) return
      context.globalAlpha = frame.alpha
      withBlur(context, finished, frame.blur, input, () => {
        drawCover(context, frame.x, frame.y, frame.size, frame.size * 0.78, floater.color, floater.kind, finished, time + floater.offset * 9, frame.size * 0.03)
        label(context, floater.label, frame.x, frame.y + frame.size * 0.78 + Math.max(10, frame.size * 0.07), Math.max(8, frame.size * 0.05), 500, '#0c1117', true, '#c9d3de')
      })
      context.globalAlpha = 1
    })
  },
  wander(time, width, height) {
    const input = { lensX: width / 2, lensY: height / 2, lensRadius: 0, lensSpeed: 0, blurScale: 1 }
    const target = floaters
      .map((floater) => floaterFrame(floater, time + 1.2, width, height, input))
      .filter((frame) => frame.alpha > 0.9 && frame.x > 0 && frame.x + frame.size < width && frame.y > 40 && frame.y + frame.size * 0.78 < height - 40)
      .sort((a, b) => a.blur - b.blur)[0]
    if (!target) return { x: width * 0.72, y: height * 0.5 }
    return { x: target.x + target.size * 0.55, y: target.y + target.size * 0.42 }
  },
}

const carousel = { offset: 0, speed: 46, skew: 0 }

export const carrete: Scene = {
  id: 'carrete',
  paper: '#0b0e13',
  lensPaper: '#0b0e13',
  magnify: 0.72,
  dark: true,
  nameColor: '#eef2f6',
  nameCenter: (width, height) => height - clamp(width * 0.135, 72, 232) * 0.62 - 24,
  drawName(context, width, height, color) {
    const size = clamp(width * 0.135, 72, 232)
    context.font = `500 ${size}px ${SANS}`
    context.fillStyle = color
    setTracking(context, -0.055 * size)
    context.fillText('Guido Kogan', clamp(width * 0.03, 20, 44), height - size * 0.3 - 24)
    setTracking(context, 0)
  },
  update(_time, input) {
    const target = 46 + Math.min(input.lensSpeed, 60) * 9
    carousel.speed += (target - carousel.speed) * 0.04
    carousel.offset += carousel.speed / 60
    carousel.skew += ((carousel.speed - 46) * -0.0009 - carousel.skew) * 0.08
  },
  draw(context, finished, time, width, height, input) {
    const cardHeight = height * 0.4
    const cardWidth = cardHeight * 1.22
    const gap = cardWidth * 0.12
    const span = cardWidth + gap
    const period = span * projects.length
    const top = height * 0.17
    const center = width * 0.55
    for (let index = 0; index < projects.length + 2; index++) {
      const raw = index * span - (carousel.offset % period)
      const x = ((raw % period) + period) % period - span
      if (x > width + span) continue
      const project = projects[index % projects.length]
      const distance = clamp(Math.abs(x + cardWidth / 2 - center) / (width * 0.5), 0, 1)
      const scale = 1 + (1 - distance) * 0.1
      const blur = distance * distance * 14
      const cardX = x + cardWidth / 2 - (cardWidth * scale) / 2
      const cardY = top + cardHeight / 2 - (cardHeight * scale) / 2
      withBlur(context, finished, blur, input, () => {
        context.save()
        context.translate(cardX, cardY + cardHeight * scale)
        context.transform(1, 0, carousel.skew, 1, 0, 0)
        context.translate(-cardX, -(cardY + cardHeight * scale))
        drawCover(context, cardX, cardY, cardWidth * scale, cardHeight * scale, project.color, project.kind, finished, time + index, 10)
        label(context, project.title, cardX, cardY + cardHeight * scale + 30, 17, 500, '#eef2f6', true, '#252c36')
        label(context, project.tag, cardX, cardY + cardHeight * scale + 52, 13, 400, '#8b95a2', true, '#252c36')
        context.restore()
      })
    }
  },
  wander: (time, width, height) => ({ x: width * (0.55 + 0.1 * Math.sin(time * 0.5)), y: height * (0.36 + 0.07 * Math.sin(time * 0.37)) }),
}

type Atom = {
  kind: 'chip' | 'button' | 'toggle' | 'avatar' | 'cursor' | 'metric' | 'bar' | 'check' | 'search' | 'row'
  text: string
  color: string
  home: Point
  width: number
  height: number
  scatter: Point
  spin: number
  depth: number
  phase: number
}


function createAtoms(): Atom[] {
  const random = seeded(5)
  const layout: Omit<Atom, 'scatter' | 'spin' | 'depth' | 'phase'>[] = [
    { kind: 'search', text: 'Search accounts, people, signals', color: '#ffffff', home: { x: 0.06, y: 0.07 }, width: 0.62, height: 0.075 },
    { kind: 'avatar', text: 'GK', color: '#5b9ee0', home: { x: 0.86, y: 0.065 }, width: 0.08, height: 0.085 },
    { kind: 'metric', text: '98%', color: '#13243a', home: { x: 0.06, y: 0.2 }, width: 0.27, height: 0.22 },
    { kind: 'metric', text: '12', color: '#d6e7f8', home: { x: 0.36, y: 0.2 }, width: 0.27, height: 0.22 },
    { kind: 'bar', text: '', color: '#d9d3f5', home: { x: 0.66, y: 0.2 }, width: 0.28, height: 0.22 },
    { kind: 'chip', text: 'Hiring', color: '#cdeadc', home: { x: 0.06, y: 0.48 }, width: 0.14, height: 0.06 },
    { kind: 'chip', text: '500+ employees', color: '#d6e7f8', home: { x: 0.22, y: 0.48 }, width: 0.22, height: 0.06 },
    { kind: 'chip', text: 'Has broker', color: '#efe2cf', home: { x: 0.46, y: 0.48 }, width: 0.18, height: 0.06 },
    { kind: 'toggle', text: 'Auto-sync', color: '#5b9ee0', home: { x: 0.72, y: 0.48 }, width: 0.22, height: 0.06 },
    { kind: 'row', text: 'Northwind Health', color: '#ffffff', home: { x: 0.06, y: 0.59 }, width: 0.88, height: 0.08 },
    { kind: 'row', text: 'Lumen Logistics', color: '#ffffff', home: { x: 0.06, y: 0.69 }, width: 0.88, height: 0.08 },
    { kind: 'row', text: 'Meridian Foods', color: '#ffffff', home: { x: 0.06, y: 0.79 }, width: 0.88, height: 0.08 },
    { kind: 'check', text: 'Critics passed', color: '#cdeadc', home: { x: 0.06, y: 0.9 }, width: 0.26, height: 0.06 },
    { kind: 'button', text: 'Ship it', color: '#0c1117', home: { x: 0.76, y: 0.9 }, width: 0.18, height: 0.065 },
    { kind: 'cursor', text: 'critic.copy', color: '#5b9ee0', home: { x: 0.52, y: 0.62 }, width: 0.16, height: 0.05 },
    { kind: 'cursor', text: 'builder', color: '#13243a', home: { x: 0.3, y: 0.33 }, width: 0.13, height: 0.05 },
  ]
  return layout.map((atom, index) => ({
    ...atom,
    scatter: { x: 0.36 + random() * 0.6, y: 0.1 + random() * 0.82 },
    spin: (random() - 0.5) * 0.7,
    depth: index % 4 === 0 ? 0 : 0.3 + random() * 0.9,
    phase: random() * Math.PI * 2,
  }))
}

const atoms = createAtoms()

function panelBox(width: number, height: number) {
  const panelWidth = Math.min(width * 0.5, height * 1.05)
  return { x: width * 0.96 - panelWidth, y: height * 0.14, width: panelWidth, height: panelWidth * 0.72 }
}

function drawAtom(context: CanvasRenderingContext2D, atom: Atom, x: number, y: number, width: number, height: number, time: number) {
  const dark = atom.color === '#0c1117' || atom.color === '#13243a'
  const text = dark ? '#ffffff' : '#0c1117'
  const font = Math.max(9, height * 0.42)
  const radius = Math.min(height / 2, 14)
  if (atom.kind === 'cursor') {
    context.fillStyle = atom.color
    context.beginPath()
    context.moveTo(x, y)
    context.lineTo(x, y + height * 0.9)
    context.lineTo(x + height * 0.25, y + height * 0.66)
    context.lineTo(x + height * 0.58, y + height * 0.62)
    context.closePath()
    context.fill()
    context.font = `500 ${font * 0.9}px ${MONO}`
    const labelWidth = context.measureText(atom.text).width + font
    roundRect(context, x + height * 0.5, y + height * 0.75, labelWidth, height * 0.8, height * 0.4)
    context.fill()
    context.fillStyle = '#ffffff'
    context.fillText(atom.text, x + height * 0.5 + font * 0.5, y + height * 1.3)
    return
  }
  roundRect(context, x, y, width, height, atom.kind === 'metric' || atom.kind === 'bar' ? 12 : radius)
  context.fillStyle = atom.color
  context.fill()
  if (atom.color === '#ffffff') {
    context.strokeStyle = '#dde4ec'
    context.lineWidth = 1
    context.stroke()
  }
  context.fillStyle = text
  if (atom.kind === 'metric') {
    context.font = `600 ${height * 0.42}px ${SANS}`
    context.fillText(atom.text === '98%' ? `${90 + Math.round(8 * Math.abs(Math.sin(time * 0.4)))}%` : atom.text, x + width * 0.1, y + height * 0.62)
    context.font = `400 ${height * 0.12}px ${SANS}`
    context.globalAlpha = 0.7
    context.fillText(atom.text === '98%' ? 'Reviews passed' : 'Shipped this week', x + width * 0.1, y + height * 0.84)
    context.globalAlpha = 1
    return
  }
  if (atom.kind === 'bar') {
    for (let index = 0; index < 9; index++) {
      const value = 0.3 + 0.6 * Math.abs(Math.sin(index * 0.7 + time * 0.9))
      context.fillStyle = index === 6 ? '#5b9ee0' : 'rgba(12,17,23,0.18)'
      roundRect(context, x + width * (0.08 + index * 0.095), y + height * (0.88 - value * 0.7), width * 0.06, height * value * 0.7, 3)
      context.fill()
    }
    return
  }
  if (atom.kind === 'avatar') {
    context.font = `600 ${font}px ${SANS}`
    context.fillStyle = '#ffffff'
    context.fillText(atom.text, x + width * 0.24, y + height * 0.64)
    return
  }
  if (atom.kind === 'toggle') {
    const on = Math.sin(time * 1.2) > -0.3
    roundRect(context, x + height * 0.25, y + height * 0.22, height * 1.1, height * 0.56, height * 0.28)
    context.fillStyle = on ? '#ffffff' : 'rgba(255,255,255,0.4)'
    context.fill()
    context.fillStyle = atom.color
    context.beginPath()
    context.arc(x + height * (on ? 1.07 : 0.53), y + height * 0.5, height * 0.2, 0, Math.PI * 2)
    context.fill()
    context.fillStyle = '#ffffff'
    context.font = `500 ${font}px ${SANS}`
    context.fillText(atom.text, x + height * 1.6, y + height * 0.65)
    return
  }
  if (atom.kind === 'row') {
    context.fillStyle = '#d6e7f8'
    context.beginPath()
    context.arc(x + height * 0.5, y + height * 0.5, height * 0.22, 0, Math.PI * 2)
    context.fill()
    context.fillStyle = text
    context.font = `500 ${font * 0.9}px ${SANS}`
    context.fillText(atom.text, x + height, y + height * 0.62)
    context.fillStyle = '#6d7682'
    context.fillText(['2,410', '5,120', '7,280'][atoms.indexOf(atom) % 3], x + width * 0.62, y + height * 0.62)
    return
  }
  if (atom.kind === 'check') {
    context.fillStyle = '#0c1117'
    context.font = `600 ${font}px ${SANS}`
    context.fillText('✓', x + height * 0.35, y + height * 0.66)
  }
  context.font = `500 ${font}px ${SANS}`
  context.fillStyle = atom.kind === 'search' ? '#6d7682' : text
  context.fillText(atom.text, x + (atom.kind === 'check' ? height * 1.1 : height * 0.42), y + height * 0.65)
}

export const piezas: Scene = {
  id: 'piezas',
  paper: '#eef2f6',
  lensPaper: '#f6f8fb',
  magnify: 0.72,
  dark: false,
  nameColor: '#0c1117',
  nameCenter: (width, height) => height * 0.15 + clamp(width * 0.13, 84, 210) * 0.84,
  drawName(context, width, height, color) {
    const size = clamp(width * 0.13, 84, 210)
    context.font = `500 ${size}px ${SANS}`
    context.fillStyle = color
    setTracking(context, -0.06 * size)
    const left = clamp(width * 0.03, 20, 44)
    context.fillText('Guido', left, height * 0.15 + size * 0.78)
    context.fillText('Kogan', left, height * 0.15 + size * 1.62)
    setTracking(context, 0)
  },
  update() {},
  draw(context, finished, time, width, height, input) {
    const panel = panelBox(width, height)
    if (finished) {
      context.save()
      roundRect(context, panel.x - panel.width * 0.03, panel.y - panel.height * 0.03, panel.width * 1.06, panel.height * 1.08, 18)
      context.fillStyle = '#ffffff'
      context.fill()
      context.strokeStyle = '#dde4ec'
      context.stroke()
      context.restore()
    }
    const ordered = [...atoms].sort((a, b) => b.depth - a.depth)
    ordered.forEach((atom) => {
      const homeX = panel.x + atom.home.x * panel.width
      const homeY = panel.y + atom.home.y * panel.height
      const atomWidth = atom.width * panel.width
      const atomHeight = atom.height * panel.height * 1.35
      if (finished) {
        drawAtom(context, atom, homeX, homeY, atomWidth, atomHeight * 0.74, time)
        return
      }
      const floatX = atom.scatter.x * width + Math.sin(time * 0.5 + atom.phase) * 14
      const floatY = atom.scatter.y * height + Math.cos(time * 0.43 + atom.phase) * 18
      const pull = smoothstep(input.lensRadius * 3.2, input.lensRadius * 0.9, Math.hypot(input.lensX - floatX, input.lensY - floatY))
      const x = floatX + (homeX - floatX) * pull * 0.45
      const y = floatY + (homeY - floatY) * pull * 0.45
      const angle = atom.spin * (1 - pull) + Math.sin(time * 0.6 + atom.phase) * 0.06
      const scale = 1.25 - atom.depth * 0.35
      withBlur(context, false, atom.depth * 7 * (1 - pull), input, () => {
        context.save()
        context.translate(x + atomWidth / 2, y + atomHeight / 2)
        context.rotate(angle)
        context.scale(scale, scale)
        drawAtom(context, atom, -atomWidth / 2, -atomHeight / 2, atomWidth, atomHeight, time)
        context.restore()
      })
    })
  },
  wander(time, width, height) {
    const panel = panelBox(width, height)
    const points = [
      { x: 0.2, y: 0.3 },
      { x: 0.6, y: 0.3 },
      { x: 0.8, y: 0.52 },
      { x: 0.4, y: 0.7 },
      { x: 0.25, y: 0.85 },
      { x: 0.8, y: 0.9 },
    ].map((point) => ({ x: panel.x + point.x * panel.width, y: panel.y + point.y * panel.height }))
    const step = 3.2
    const index = Math.floor(time / step)
    const local = Math.min(1, (time % step) / (step * 0.6))
    const eased = local * local * (3 - 2 * local)
    const from = points[index % points.length]
    const to = points[(index + 1) % points.length]
    return { x: from.x + (to.x - from.x) * eased, y: from.y + (to.y - from.y) * eased }
  },
}

export const scenes = { profundidad, carrete, piezas }
export type SceneId = keyof typeof scenes
