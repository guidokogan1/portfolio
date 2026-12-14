import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { darkTone, drawScreen, lightTone, type ScreenKind } from '../foco/screens'

gsap.registerPlugin(ScrollTrigger)

export function smoothScroll() {
  const lenis = new Lenis({ lerp: 0.09 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export type Work = { title: string; tag: string; year: string; color: string; ink: string; image?: string; kind?: ScreenKind; dark?: boolean }

export const works: Work[] = [
  { title: 'BenefitFlow', tag: 'Product design and design systems', year: '2025 to now', image: 'work/benefitflow-5.jpg', color: '#1d2f5c', ink: '#ffffff' },
  { title: 'Centr', tag: 'Design system', year: '2024', image: 'work/centr-4.jpg', color: '#e9eaee', ink: '#111216' },
  { title: 'Ahead', tag: 'Product design and design system', year: '2023', image: 'work/ahead-3.jpg', color: '#e9eaee', ink: '#111216' },
  { title: 'YouScience', tag: 'Design system', year: '2023', image: 'work/youscience-4.jpg', color: '#e9eaee', ink: '#111216' },
  { title: 'Vecindary', tag: 'Product design and design system', year: '2023', image: 'work/vecindary-1.jpg', color: '#e9eaee', ink: '#111216' },
  { title: 'Creative Juice', tag: 'Product design and design system', year: '2023', image: 'work/creative-juice-3.jpg', color: '#e9eaee', ink: '#111216' },
  { title: 'Explorando con Sofi', tag: 'Website, design and code', year: 'Side project', color: '#3d7fe0', ink: '#ffffff' },
  { title: 'Media Trade', tag: 'Magazine', year: 'Editorial', color: '#1b1c21', ink: '#f2f2f4' },
]

const images = new Map<string, HTMLImageElement>()

function loadImage(source: string) {
  if (!images.has(source)) {
    const image = new Image()
    image.src = source
    images.set(source, image)
  }
  return images.get(source)!
}

function paintImage(context: CanvasRenderingContext2D, image: HTMLImageElement, width: number, height: number, zoom: number) {
  const inset = 0.01
  const sourceX = image.naturalWidth * inset
  const sourceY = image.naturalHeight * inset
  const sourceWidth = image.naturalWidth * (1 - inset * 2)
  const sourceHeight = image.naturalHeight * (1 - inset * 2)
  const ratio = Math.max(width / sourceWidth, height / sourceHeight) * zoom
  const drawWidth = sourceWidth * ratio
  const drawHeight = sourceHeight * ratio
  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight)
}

function paintCover(context: CanvasRenderingContext2D, work: Work, width: number, height: number) {
  context.fillStyle = work.color
  context.fillRect(0, 0, width, height)
  context.fillStyle = work.ink
  context.font = `500 ${Math.round(width * 0.085)}px "Inter Tight Variable", sans-serif`
  context.letterSpacing = `${-width * 0.003}px`
  context.fillText(work.title, width * 0.07, height * 0.86)
  context.globalAlpha = 0.55
  context.font = `400 ${Math.round(Math.max(11, width * 0.024))}px "Inter Tight Variable", sans-serif`
  context.letterSpacing = '0px'
  context.fillText('Screens on the way', width * 0.07, height * 0.12)
  context.globalAlpha = 1
}

export function paintWork(canvas: HTMLCanvasElement, work: Work, offset: number) {
  const context = canvas.getContext('2d')!
  const scale = Math.min(window.devicePixelRatio, 2)
  let visible = false
  let paintedWidth = 0
  let zoom = 1
  let painted = false
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(canvas)
  gsap.ticker.add((time) => {
    if (!visible) return
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const resized = paintedWidth !== width
    paintedWidth = width
    if (resized) {
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
    }
    context.setTransform(scale, 0, 0, scale, 0, 0)
    if (work.image) {
      const image = loadImage(work.image)
      if (!image.complete || !image.naturalWidth) return
      const target = canvas.matches(':hover') ? 1.06 : 1
      zoom += (target - zoom) * 0.08
      if (!resized && Math.abs(target - zoom) < 0.0005 && painted) return
      paintImage(context, image, width, height, zoom)
      painted = true
      return
    }
    if (!work.kind) {
      if (resized) paintCover(context, work, width, height)
      return
    }
    context.fillStyle = work.color
    context.fillRect(0, 0, width, height)
    const screenWidth = width * 0.84
    drawScreen(context, { x: width * 0.1, y: height * 0.14, width: screenWidth, height: screenWidth * 0.64 }, time + offset, true, work.kind, work.dark ? darkTone : lightTone)
  })
}

export const story = "I'm Guido Kogan, a product designer from Buenos Aires who ships with AI, from Figma to working code. I design, then I direct the agents that write the code, I review every change and I take it to production. Before that, design systems and products for Centr, YouScience, Ahead, Vecindary and Creative Juice."

export function postsMarkup() {
  return `<div class="post-row">
    <article class="post blue"><b>G</b><p>Case study<br />Centr design system</p><span>guido kogan</span></article>
    <article class="post white" data-thread-x="0.5" data-thread-y="0.5"><b>&lt;/&gt;</b><p>From the lab<br />agents at work</p><span>guido kogan</span></article>
    <article class="post black"><b>K</b><p>Shipped<br />to production</p><span>guido kogan</span></article>
  </div>`
}

export function runWhileVisible(element: Element, step: (time: number) => void) {
  let visible = true
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(element)
  gsap.ticker.add((time) => {
    if (visible) step(time)
  })
}

export function riseLines(selector: string, trigger: string) {
  gsap.from(selector, { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger, start: 'top 78%' } })
}
