import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin)

type ThreadOptions = { color: string; width: number; nodes?: boolean; gutter?: () => number }

export function thread(anchors: HTMLElement[], options: ThreadOptions) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.classList.add('thread')
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('fill', 'none')
  path.setAttribute('stroke', options.color)
  path.setAttribute('stroke-width', String(options.width))
  path.setAttribute('stroke-linecap', 'round')
  svg.append(path)
  document.body.append(svg)
  Object.assign(svg.style, { position: 'absolute', left: '0', top: '0', width: '100%', pointerEvents: 'none', zIndex: '1', overflow: 'visible' })
  const nodes: SVGCircleElement[] = []
  let trigger: ScrollTrigger | undefined

  function build() {
    const height = document.documentElement.scrollHeight
    svg.setAttribute('height', String(height))
    svg.style.height = `${height}px`
    svg.setAttribute('viewBox', `0 0 ${window.innerWidth} ${height}`)
    const points = anchors.map((anchor) => {
      const rect = anchor.getBoundingClientRect()
      const ratioX = Number(anchor.dataset.threadX ?? 0.5)
      const ratioY = Number(anchor.dataset.threadY ?? 0.5)
      return { x: options.gutter ? options.gutter() : rect.left + rect.width * ratioX, y: rect.top + window.scrollY + rect.height * ratioY }
    })
    let d = `M ${points[0].x} ${points[0].y}`
    for (let index = 1; index < points.length; index++) {
      const previous = points[index - 1]
      const current = points[index]
      const middle = (previous.y + current.y) / 2
      d += ` C ${previous.x} ${middle}, ${current.x} ${middle}, ${current.x} ${current.y}`
    }
    path.setAttribute('d', d)
    nodes.forEach((node) => node.remove())
    nodes.length = 0
    if (options.nodes) {
      points.slice(1, -1).forEach((point) => {
        const node = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
        node.setAttribute('cx', String(point.x))
        node.setAttribute('cy', String(point.y))
        node.setAttribute('r', String(options.width * 0.9))
        node.style.fill = 'var(--page)'
        node.setAttribute('stroke', options.color)
        node.setAttribute('stroke-width', String(options.width * 0.45))
        node.style.opacity = '0'
        svg.append(node)
        nodes.push(node)
      })
    }
    trigger?.kill()
    gsap.set(path, { drawSVG: '0%' })
    const first = points[0].y
    const last = points[points.length - 1].y
    trigger = ScrollTrigger.create({
      start: Math.max(0, first - window.innerHeight * 0.75),
      end: Math.max(1, last - window.innerHeight * 0.6),
      scrub: 0.6,
      onUpdate: (self) => {
        gsap.set(path, { drawSVG: `0% ${(self.progress * 100).toFixed(2)}%` })
        const reached = first + (last - first) * self.progress
        nodes.forEach((node) => (node.style.opacity = Number(node.getAttribute('cy')) <= reached ? '1' : '0'))
      },
    })
  }

  build()
  let timer = 0
  window.addEventListener('resize', () => {
    clearTimeout(timer)
    timer = window.setTimeout(() => {
      build()
      ScrollTrigger.refresh()
    }, 200)
  })
  return { rebuild: build }
}
